// Truy vấn dữ liệu - sách
const pool = require("../config/db");

// Lọc theo thao tác
async function getAllBooks(filters = {}) {
  let sql = `
    SELECT
    books.*,
    categories.name AS category_name 
    FROM books 
    LEFT JOIN categories ON books.category_id = categories.id 
    WHERE 1=1
  `;

  // Bấm chọn Danh mục
  const params = [];
  if (filters.category) {
    sql += ` AND books.category_id = ?`;
    params.push(filters.category);
  }

  // Sử dụng Thanh tìm kiếm
  if (filters.keyword && filters.keyword.trim() !== "") {
    sql += ` AND books.title LIKE ?`;
    params.push(`%${filters.keyword.trim()}%`);
  }

  // Trả về kết quả lọc
  const ketQua = await pool.query(sql, params);
  const rows = ketQua[0];
  return rows;
}

// Dữ liệu ở trang hiển thị chi tiết về sách
async function getBookById(id) {
  const sql = `
        SELECT books.*, categories.name AS category_name
        FROM books
        LEFT JOIN categories ON books.category_id = categories.id
        WHERE books.id = ?
    `;
  const ketQua = await pool.query(sql, [id]);
  const rows = ketQua[0];
  return rows[0];
}

// Thêm sách
async function createBook(bookData) {
  const sql = `
    INSERT INTO books (title, author, price, stock, description, category_id, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  const params = [
    bookData.title,
    bookData.author,
    bookData.price,
    bookData.stock,
    bookData.description,
    bookData.category_id,
    bookData.image_url || null,
  ];
  const ketQua = await pool.query(sql, params);
  const result = ketQua[0];
  return result.insertId;
}

// Chỉnh sửa sách
async function updateBook(id, bookData) {
  const sql = `
    UPDATE books 
    SET title = ?, author = ?, price = ?, stock = ?, description = ?, category_id = ?, image_url = ? 
    WHERE id = ?
  `;
  const params = [
    bookData.title,
    bookData.author,
    bookData.price,
    bookData.stock,
    bookData.description,
    bookData.category_id,
    bookData.image_url || null,
    id,
  ];
  const ketQua = await pool.query(sql, params);
  const result = ketQua[0];
  return result.affectedRows;
}

// Xóa sách
async function deleteBook(id) {
  const sql = `DELETE FROM books WHERE id = ?`;
  const ketQua = await pool.query(sql, [id]);
  const result = ketQua[0];
  return result.affectedRows;
}

module.exports = {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};