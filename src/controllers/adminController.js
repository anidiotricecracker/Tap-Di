// Điều phối thao tác của người bán
const bookModel = require("../models/bookModel");
const categoryModel = require("../models/categoryModel");
const orderModel = require("../models/orderModel");

// 1. Hiển thị form thêm sách mới (GET /admin/books/add)
async function getAddBookPage(req, res) {
  try {
    const categories = await categoryModel.getAllCategories();
    res.render("admin/addBook", { categories });
  } catch (error) {
    console.error("Lỗi khi tải trang thêm sách:", error);
    res.status(500).send("Lỗi máy chủ nội bộ");
  }
}

// 2. Xử lý lưu sách mới vào database (POST /admin/books/add)
async function postAddBook(req, res) {
  try {
    const {
      title,
      author,
      price,
      stock,
      description,
      category_id,
      image_url,
    } = req.body;

    // Ép kiểu dữ liệu từ String sang Number
    const numPrice = Number(price);
    const numStock = Number(stock) || 0;
    const numCategoryId = Number(category_id);

    // Kiểm tra validation cơ bản
    if (
      !title ||
      title.trim() === "" ||
      !author ||
      author.trim() === "" ||
      isNaN(numPrice) ||
      numPrice < 0 ||
      isNaN(numCategoryId) ||
      numCategoryId <= 0
    ) {
      return res
        .status(400)
        .send(
          "Dữ liệu không hợp lệ! Vui lòng nhập đầy đủ tên sách, tác giả, danh mục và giá không âm.",
        );
    }

    // Gọi Model để thêm vào MySQL
    await bookModel.createBook({
      title: title.trim(),
      author: author.trim(),
      price: numPrice,
      stock: numStock,
      description: description ? description.trim() : "",
      category_id: numCategoryId,
      image_url: image_url && image_url.trim() !== "" ? image_url.trim() : null,
    });

    // Chuyển hướng về trang quản lý sách của Admin
    res.redirect("/admin/books");
  } catch (error) {
    console.error("Lỗi khi thêm sách mới:", error);
    res.status(500).send("Lỗi máy chủ khi lưu sách");
  }
}

// 3. Hiển thị danh sách sách quản trị (GET /admin/books)
async function getManageBooksPage(req, res) {
  try {
    const books = await bookModel.getAllBooks();
    res.render("admin/manageBooks", { books });
  } catch (error) {
    console.error("Lỗi khi tải trang quản lý sách:", error);
    res.status(500).send("Lỗi máy chủ nội bộ");
  }
}

// 4. Hiển thị form sửa sách kèm dữ liệu cũ (GET /admin/books/edit/:id)
async function getEditBookPage(req, res) {
  try {
    const id = req.params.id;
    const [book, categories] = await Promise.all([
      bookModel.getBookById(id),
      categoryModel.getAllCategories(),
    ]);

    if (!book) {
      return res.status(404).send("Không tìm thấy cuốn sách này!");
    }

    // Tự động chọn đúng danh mục cũ
    const formattedCategories = [];
    for (let i = 0; i < categories.length; i++) {
      const currentCategory = categories[i];
      let isMatch = false;
      if (currentCategory.id === book.category_id) {
        isMatch = true;
      }
      const newCategoryObject = {
        id: currentCategory.id,
        name: currentCategory.name,
        isSelected: isMatch,
      };
      formattedCategories.push(newCategoryObject);
    }

    res.render("admin/editBook", { book, categories: formattedCategories });
  } catch (error) {
    console.error("Lỗi khi tải trang sửa sách:", error);
    res.status(500).send("Lỗi máy chủ nội bộ");
  }
}

// 5. Xử lý cập nhật thông tin sách (POST /admin/books/edit/:id)
async function postEditBook(req, res) {
  try {
    const id = req.params.id;
    const {
      title,
      author,
      price,
      stock,
      description,
      category_id,
      image_url,
    } = req.body;

    // Ép kiểu và kiểm tra dữ liệu tương tự postAddBook
    const numPrice = Number(price);
    const numStock = Number(stock) || 0;
    const numCategoryId = Number(category_id);

    if (
      !title ||
      title.trim() === "" ||
      !author ||
      author.trim() === "" ||
      isNaN(numPrice) ||
      numPrice < 0 ||
      isNaN(numCategoryId) ||
      numCategoryId <= 0
    ) {
      return res
        .status(400)
        .send(
          "Dữ liệu không hợp lệ! Vui lòng nhập đầy đủ tên sách, tác giả, danh mục và giá không âm.",
        );
    }

    await bookModel.updateBook(id, {
      title: title.trim(),
      author: author.trim(),
      price: numPrice,
      stock: numStock,
      description: description ? description.trim() : "",
      category_id: numCategoryId,
      image_url: image_url && image_url.trim() !== "" ? image_url.trim() : null,
    });

    res.redirect("/admin/books");
  } catch (error) {
    console.error("Lỗi khi cập nhật sách:", error);
    res.status(500).send("Lỗi máy chủ khi cập nhật sách");
  }
}

// 6. Xử lý xóa sách (POST /admin/books/delete/:id)
async function postDeleteBook(req, res) {
  try {
    const id = req.params.id;
    await bookModel.deleteBook(id);
    res.redirect("/admin/books");
  } catch (error) {
    console.error("Lỗi khi xóa sách:", error);
    res.status(500).send("Lỗi máy chủ khi xóa sách");
  }
}

// 7. Hiển thị danh sách toàn bộ đơn hàng cho Admin (GET /admin/orders)
async function getManageOrdersPage(req, res) {
  try {
    const orders = await orderModel.getAllOrders();

    for (let i = 0; i < orders.length; i++) {
      const currentOrder = orders[i];
      currentOrder.isPending = currentOrder.status === "pending";
      currentOrder.isConfirmed = currentOrder.status === "confirmed";
      currentOrder.isShipping = currentOrder.status === "shipping";
      currentOrder.isCompleted = currentOrder.status === "completed";
      currentOrder.isCancelled = currentOrder.status === "cancelled";

      currentOrder.isBankTransfer = currentOrder.payment_method === "bank_transfer";
      currentOrder.isUnpaid = currentOrder.payment_status === "unpaid";
      currentOrder.isWaitingConfirm = currentOrder.payment_status === "waiting_confirm";
      currentOrder.isPaid = currentOrder.payment_status === "paid";
    }

    res.render("admin/manageOrders", {
      title: "Quản lý Đơn hàng",
      orders: orders,
    });
  } catch (error) {
    console.error("Lỗi khi tải trang quản lý đơn hàng:", error);
    res.status(500).send("Lỗi máy chủ nội bộ");
  }
}

// 8. Xử lý cập nhật trạng thái đơn hàng (POST /admin/orders/update-status/:id)
async function postUpdateOrderStatus(req, res) {
  try {
    const orderId = req.params.id;
    const status = req.body.status;

    const validStatuses = [
      "pending",
      "confirmed",
      "shipping",
      "completed",
      "cancelled",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).send("Trạng thái đơn hàng không hợp lệ!");
    }

    await orderModel.updateOrderStatus(orderId, status);
    res.redirect("/admin/orders");
  } catch (error) {
    console.error("Lỗi khi cập nhật trạng thái đơn hàng:", error);
    res.status(500).send("Lỗi máy chủ khi cập nhật đơn hàng");
  }
}

// 9. Xử lý cập nhật trạng thái thanh toán (POST /admin/orders/update-payment/:id)
async function postUpdatePaymentStatus(req, res) {
  try {
    const orderId = req.params.id;
    const paymentStatus = req.body.payment_status;

    const validPaymentStatuses = ["unpaid", "waiting_confirm", "paid"];

    if (!validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).send("Trạng thái thanh toán không hợp lệ!");
    }

    await orderModel.updatePaymentStatus(orderId, paymentStatus);
    res.redirect("/admin/orders");
  } catch (error) {
    console.error("Lỗi khi cập nhật trạng thái thanh toán:", error);
    res.status(500).send("Lỗi máy chủ khi cập nhật thanh toán");
  }
}

// Export các hàm xử lý
module.exports = {
  getAddBookPage,
  postAddBook,
  getManageBooksPage,
  getEditBookPage,
  postEditBook,
  postDeleteBook,
  getManageOrdersPage,
  postUpdateOrderStatus,
  postUpdatePaymentStatus,
};