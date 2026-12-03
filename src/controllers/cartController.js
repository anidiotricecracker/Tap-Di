// Điều phối thao tác với giỏ hàng
const bookModel = require("../models/bookModel");
const cartController = {
  // 1. Hiển thị trang giỏ hàng
  getCartPage: function (req, res) {
    const cart = req.session.cart || [];

    // Tính thành tiền cho từng cuốn sách
    const cartItems = cart.map(function (item) {
      return {
        book_id: item.book_id,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
      };
    });

    // Tính tổng tiền toàn bộ giỏ hàng
    const totalPrice = cartItems.reduce(function (sum, item) {
      return sum + item.subtotal;
    }, 0);

    res.render("cart", {
      title: "Giỏ hàng của bạn",
      cartItems: cartItems,
      totalPrice: totalPrice,
    });
  },

  // 2. Thêm sách vào giỏ hàng
  addToCart: async function (req, res) {
    try {
      const bookId = Number(req.params.id);
      let quantity = Number(req.body.quantity) || 1;
      if (quantity < 1) {
        quantity = 1;
      }

      // Kiểm tra tồn kho
      const book = await bookModel.getBookById(bookId);

      if (!book || book.stock <= 0) {
        return res.status(400).send("Sách không tồn tại hoặc đã hết hàng.");
      }

      // Khởi tạo giỏ hàng trong phiên đăng nhập nếu chưa có
      if (!req.session.cart) {
        req.session.cart = [];
      }

      // Kiểm tra sách đã có trong giỏ chưa
      const existingItemIndex = req.session.cart.findIndex(function (item) {
        return item.book_id === bookId;
      });

      if (existingItemIndex > -1) {
        // Nếu đã có: cộng dồn số lượng và giới hạn không vượt quá tồn kho
        const newQuantity =
          req.session.cart[existingItemIndex].quantity + quantity;
        req.session.cart[existingItemIndex].quantity = Math.min(
          newQuantity,
          book.stock,
        );
      } else {
        // Nếu chưa có: thêm mới vào mảng
        req.session.cart.push({
          book_id: book.id,
          title: book.title,
          price: book.price,
          quantity: Math.min(quantity, book.stock),
        });
      }

      res.redirect("/cart");
    } catch (error) {
      console.error("Lỗi khi thêm vào giỏ hàng:", error);
      res.status(500).send("Lỗi máy chủ nội bộ");
    }
  },

  // 3. Xóa một đầu sách khỏi giỏ
  removeFromCart: function (req, res) {
    const bookId = Number(req.params.id);

    if (req.session.cart) {
      req.session.cart = req.session.cart.filter(function (item) {
        return item.book_id !== bookId;
      });
    }

    res.redirect("/cart");
  },
};

module.exports = cartController;
