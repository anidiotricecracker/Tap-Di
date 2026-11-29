const bookModel = require('../models/bookModel');
const categoryModel = require('../models/categoryModel');

// 1. Hiển thị form thêm sách mới (GET /admin/books/add)
async function getAddBookPage(req, res) {
  try {
    const categories = await categoryModel.getAllCategories();
    res.render('admin/addBook', { categories });
  } catch (error) {
    console.error('Lỗi khi tải trang thêm sách:', error);
    res.status(500).send('Lỗi máy chủ nội bộ');
  }
}

// 2. Xử lý lưu sách mới vào database (POST /admin/books/add)
async function postAddBook(req, res) {
  try {
    const { title, author, price, stock, description, category_id } = req.body;

    // Ép kiểu dữ liệu từ String sang Number
    const numPrice = Number(price);
    const numStock = Number(stock) || 0;
    const numCategoryId = Number(category_id);

    // Kiểm tra validation cơ bản
    if (
      !title || title.trim() === '' ||
      !author || author.trim() === '' ||
      isNaN(numPrice) || numPrice < 0 ||
      isNaN(numCategoryId) || numCategoryId <= 0
    ) {
      return res.status(400).send('Dữ liệu không hợp lệ! Vui lòng nhập đầy đủ tên sách, tác giả, danh mục và giá không âm.');
    }

    // Gọi Model để thêm vào MySQL
    await bookModel.createBook({
      title: title.trim(),
      author: author.trim(),
      price: numPrice,
      stock: numStock,
      description: description ? description.trim() : '',
      category_id: numCategoryId,
    });

    // Chuyển hướng về trang chủ theo luồng PRG
    res.redirect('/');
  } catch (error) {
    console.error('Lỗi khi thêm sách mới:', error);
    res.status(500).send('Lỗi máy chủ khi lưu sách');
  }
}

// 3. Export các hàm xử lý
module.exports = {
  getAddBookPage,
  postAddBook,
};