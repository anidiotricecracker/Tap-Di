// Điều phối thao tác của người bán
const bookModel = require("../models/bookModel");
const categoryModel = require("../models/categoryModel");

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
    const { title, author, price, stock, description, category_id } = req.body;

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
    const { title, author, price, stock, description, category_id } = req.body;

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

// Export các hàm xử lý
module.exports = {
  getAddBookPage,
  postAddBook,
  getManageBooksPage,
  getEditBookPage,
  postEditBook,
  postDeleteBook,
};
