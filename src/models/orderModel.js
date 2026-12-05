const pool = require("../config/db");

async function createOrder(orderData, cartItems) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Lưu thông tin chung của đơn hàng vào bảng orders (có thêm payment_method)
    const insertOrderSql = `
            INSERT INTO orders (user_id, customer_name, customer_phone, shipping_address, total_amount, payment_method)
            VALUES (?, ?, ?, ?, ?, ?)
        `;
    const orderParams = [
      orderData.user_id,
      orderData.customer_name,
      orderData.customer_phone,
      orderData.shipping_address,
      orderData.total_amount,
      orderData.payment_method || "cod",
    ];

    const [orderResult] = await connection.query(insertOrderSql, orderParams);
    const orderId = orderResult.insertId;

    // 2. Duyệt từng sách trong giỏ để lưu vào order_items và trừ tồn kho
    const insertItemSql = `
            INSERT INTO order_items (order_id, book_id, quantity, price)
            VALUES (?, ?, ?, ?)
        `;
    const updateStockSql = `
            UPDATE books
            SET stock = stock - ?
            WHERE id = ? AND stock >= ?
        `;

    for (let i = 0; i < cartItems.length; i++) {
      const item = cartItems[i];
      const bookId = item.book_id || item.bookId || item.id;
      const quantity = Number(item.quantity);
      const price = Number(item.price);

      // Lưu chi tiết món hàng
      await connection.query(insertItemSql, [orderId, bookId, quantity, price]);

      // Trừ tồn kho an toàn (chỉ trừ khi stock >= quantity)
      const [updateResult] = await connection.query(updateStockSql, [
        quantity,
        bookId,
        quantity,
      ]);

      if (updateResult.affectedRows === 0) {
        throw new Error(
          'Sách "' +
            (item.title || "ID " + bookId) +
            '" đã hết hàng hoặc không đủ số lượng!',
        );
      }
    }

    // 3. Xác nhận hoàn tất toàn bộ giao dịch
    await connection.commit();
    return orderId;
  } catch (error) {
    // Có bất kỳ lỗi nào xảy ra -> hoàn tác toàn bộ thay đổi
    await connection.rollback();
    throw error;
  } finally {
    // Luôn trả kết nối về lại cho pool
    connection.release();
  }
}

// Lấy danh sách đơn hàng của 1 khách hàng kèm danh sách sách bên trong
async function getOrdersByUserId(userId) {
  const selectOrdersSql =
    "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC";
  const [orders] = await pool.query(selectOrdersSql, [userId]);

  const selectItemsSql = `
        SELECT order_items.*, books.title AS title
        FROM order_items
        LEFT JOIN books ON order_items.book_id = books.id
        WHERE order_items.order_id = ?
    `;

  for (let i = 0; i < orders.length; i++) {
    const currentOrder = orders[i];
    const [items] = await pool.query(selectItemsSql, [currentOrder.id]);
    currentOrder.items = items;
  }

  return orders;
}

// Lấy toàn bộ đơn hàng cho Admin kèm email tài khoản đặt và danh sách sách
async function getAllOrders() {
  const selectAllOrdersSql = `
        SELECT orders.*, users.email AS user_email
        FROM orders
        LEFT JOIN users ON orders.user_id = users.id
        ORDER BY orders.created_at DESC
    `;
  const [orders] = await pool.query(selectAllOrdersSql);

  const selectItemsSql = `
        SELECT order_items.*, books.title AS title
        FROM order_items
        LEFT JOIN books ON order_items.book_id = books.id
        WHERE order_items.order_id = ?
    `;

  for (let i = 0; i < orders.length; i++) {
    const currentOrder = orders[i];
    const [items] = await pool.query(selectItemsSql, [currentOrder.id]);
    currentOrder.items = items;
  }

  return orders;
}

// Cập nhật trạng thái đơn hàng
async function updateOrderStatus(orderId, status) {
  const updateStatusSql = "UPDATE orders SET status = ? WHERE id = ?";
  const [result] = await pool.query(updateStatusSql, [status, orderId]);
  return result.affectedRows;
}

// Khách hàng xác nhận đã chuyển khoản (chỉ áp dụng cho đơn của chính user đó và đang unpaid)
async function confirmCustomerTransfer(orderId, userId) {
  const sql = `
        UPDATE orders
        SET payment_status = 'waiting_confirm'
        WHERE id = ? AND user_id = ? AND payment_method = 'bank_transfer' AND payment_status = 'unpaid'
    `;
  const [result] = await pool.query(sql, [orderId, userId]);
  return result.affectedRows;
}

// Admin cập nhật trạng thái thanh toán (unpaid / waiting_confirm / paid)
async function updatePaymentStatus(orderId, paymentStatus) {
  const sql = "UPDATE orders SET payment_status = ? WHERE id = ?";
  const [result] = await pool.query(sql, [paymentStatus, orderId]);
  return result.affectedRows;
}

module.exports = {
  createOrder,
  getOrdersByUserId,
  getAllOrders,
  updateOrderStatus,
  confirmCustomerTransfer,
  updatePaymentStatus,
};