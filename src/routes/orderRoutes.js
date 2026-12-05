const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middlewares/authMiddleware');

// Áp dụng middleware kiểm tra đăng nhập cho toàn bộ các route đơn hàng bên dưới
router.use(authMiddleware.isAuthenticated);

router.get('/checkout', orderController.getCheckoutPage);
router.post('/checkout', orderController.postCheckout);
router.get('/my-orders', orderController.getMyOrdersPage);
router.post('/confirm-transfer/:id', orderController.postConfirmTransfer);

module.exports = router;