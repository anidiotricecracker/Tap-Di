const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.get('/books/add', adminController.getAddBookPage);
router.post('/books/add', adminController.postAddBook);
router.get('/books', adminController.getManageBooksPage);
router.get('/books/edit/:id', adminController.getEditBookPage);
router.post('/books/edit/:id', adminController.postEditBook);
router.post('/books/delete/:id', adminController.postDeleteBook);

module.exports = router;