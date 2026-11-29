// Truy vấn dữ liệu - danh mục sách
const pool = require("../config/db");

const getAllCategories = async function () {
  const sql = `SELECT * FROM categories`;
  const ketQua = await pool.query(sql);
  const rows = ketQua[0];
  return rows;
};

module.exports = {
  getAllCategories,
};
