// Điều phối Trang chủ
const bookModel = require("../models/bookModel");
const categoryModel = require("../models/categoryModel");

// Xử lí thao tác từ người dùng
async function getHomePage(req, res) {
  // Lọc theo từ khóa và danh mục
  try {
    const { category, keyword } = req.query;

    const [books, categories] = await Promise.all([
      bookModel.getAllBooks({ category, keyword }),
      categoryModel.getAllCategories(),
    ]);

    // Chuyển về Trang chủ và điền dữ liệu
    res.render("home", {
      books,
      categories,
      currentKeyword: keyword || "",
      currentCategory: category || "",
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Lỗi máy chủ");
  }
}

module.exports = {
  getHomePage,
};
