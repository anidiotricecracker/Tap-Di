const pool = require('../config/db');

async function createOrder(orderData, cartItems) {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Lưu thông tin chung của đơn hàng vào bảng orders
        const insertOrderSql = `
            INSERT INTO orders (user_id, customer_name, customer_phone, shipping_address, total_amount)
            VALUES (?, ?, ?, ?, ?)
        `;
        const orderParams = [
            orderData.user_id,
            orderData.customer_name,
            orderData.customer_phone,
            orderData.shipping_address,
            orderData.total_amount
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
            const bookId = item.bookId || item.id;
            const quantity = Number(item.quantity);
            const price = Number(item.price);

            // Lưu chi tiết món hàng
            await connection.query(insertItemSql, [orderId, bookId, quantity, price]);

            // Trừ tồn kho an toàn (chỉ trừ khi stock >= quantity)
            const [updateResult] = await connection.query(updateStockSql, [quantity, bookId, quantity]);

            if (updateResult.affectedRows === 0) {
                throw new Error('Sách "' + (item.title || 'ID ' + bookId) + '" đã hết hàng hoặc không đủ số lượng!');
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

module.exports = {
    createOrder
};