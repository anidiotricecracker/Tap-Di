const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.get('/books/add', adminController.getAddBookPage);
router.post('/books/add', adminController.postAddBook);

module.exports = router;