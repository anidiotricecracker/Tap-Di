const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

router.get('/checkout', orderController.getCheckoutPage);
router.post('/checkout', orderController.postCheckout);
router.get('/my-orders', orderController.getMyOrdersPage);

module.exports = router;