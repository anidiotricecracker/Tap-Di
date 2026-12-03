const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");

// Xem giỏ hàng
router.get("/", cartController.getCartPage);

// Thêm vào giỏ
router.post("/add/:id", cartController.addToCart);

// Xóa khỏi giỏ
router.post("/remove/:id", cartController.removeFromCart);

module.exports = router;
