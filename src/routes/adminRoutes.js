const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");

// Thêm sách
router.get("/books/add", adminController.getAddBookPage);
router.post("/books/add", adminController.postAddBook);

// Quản lí sách
router.get("/books", adminController.getManageBooksPage);
    // Chỉnh sửa
router.get("/books/edit/:id", adminController.getEditBookPage);
router.post("/books/edit/:id", adminController.postEditBook);
    // Xóa
router.post("/books/delete/:id", adminController.postDeleteBook);

// Quản lí đơn hàng
router.get("/orders", adminController.getManageOrdersPage);
router.post("/orders/update-status/:id", adminController.postUpdateOrderStatus);

module.exports = router;