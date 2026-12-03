// Truy xuất dữ liệu của người dùng
const db = require("../config/db");

const userModel = {
  async findByEmail(email) {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    return rows[0];
  },

  async createUser({ full_name, email, password, role = "customer" }) {
    const [result] = await db.query(
      "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)",
      [full_name, email, password, role],
    );
    return result.insertId;
  },
};

module.exports = userModel;
