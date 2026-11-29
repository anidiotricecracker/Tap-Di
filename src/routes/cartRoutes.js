const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

// Xem giỏ hàng: GET /cart
router.get('/', cartController.getCartPage);

// Thêm vào giỏ: POST /cart/add/:id
router.post('/add/:id', cartController.addToCart);

// Xóa khỏi giỏ: POST /cart/remove/:id
router.post('/remove/:id', cartController.removeFromCart);

module.exports = router;