// Điều phối Đăng nhập - Đăng ký
const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");

// 1. ĐĂNG KÝ
// Hiển thị màn hình (form) đăng ký

const authController = {
  getRegisterPage: function (req, res) {
    res.render("auth/register", { title: "Đăng ký tài khoản" });
  },

  // Nhận dữ liệu từ form và xử lý tạo tài khoản mới
  postRegister: async function (req, res) {
    try {
      // Lấy từng dữ liệu người dùng nhập từ form (req.body)
      const full_name = req.body.full_name;
      const email = req.body.email;
      const password = req.body.password;

      // Kiểm tra xem có ô nào bị bỏ trống không
      if (!full_name || !email || !password) {
        return res.render("auth/register", {
          title: "Đăng ký tài khoản",
          error: "Vui lòng nhập đầy đủ thông tin!",
        });
      }

      // Kiểm tra xem email này đã có trong database chưa
      const existingUser = await userModel.findByEmail(email.trim());
      if (existingUser) {
        return res.render("auth/register", {
          title: "Đăng ký tài khoản",
          error: "Email đã được sử dụng!",
        });
      }

      // Băm mật khẩu thành chuỗi bảo mật rồi lưu người dùng mới vào database
      const hashedPassword = await bcrypt.hash(password, 10);
      await userModel.createUser({
        full_name: full_name.trim(),
        email: email.trim(),
        password: hashedPassword,
      });

      // Đăng ký xong thì chuyển hướng sang trang Đăng nhập
      res.redirect("/auth/login");
    } catch (error) {
      console.error("Lỗi đăng ký:", error);
      res.render("auth/register", {
        title: "Đăng ký tài khoản",
        error: "Có lỗi xảy ra, vui lòng thử lại!",
      });
    }
  },

  // 2. ĐĂNG NHẬP
  // Hiển thị màn hình (form) đăng nhập
  getLoginPage: function (req, res) {
    res.render("auth/login", { title: "Đăng nhập" });
  },

  // Nhận dữ liệu từ form và kiểm tra thông tin đăng nhập
  postLogin: async function (req, res) {
    try {
      const email = req.body.email;
      const password = req.body.password;

      // Xử lý cắt khoảng trắng của email nếu có nhập
      let cleanEmail = "";
      if (email) {
        cleanEmail = email.trim();
      }

      // Tìm tài khoản trong database theo email
      const user = await userModel.findByEmail(cleanEmail);

      // Trường hợp 1: Không tìm thấy email trong database
      if (!user) {
        return res.render("auth/login", {
          title: "Đăng nhập",
          error: "Email hoặc mật khẩu không đúng!",
        });
      }

      // Trường hợp 2: Có email nhưng mật khẩu nhập vào không khớp với chuỗi băm
      const isPasswordMatch = await bcrypt.compare(password, user.password);
      if (!isPasswordMatch) {
        return res.render("auth/login", {
          title: "Đăng nhập",
          error: "Email hoặc mật khẩu không đúng!",
        });
      }

      // Đăng nhập thành công -> Lưu thông tin vào phiên đăng nhập (không lưu mật khẩu)
      req.session.user = {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      };

      // Chuyển hướng về Trang chủ
      res.redirect("/");
    } catch (error) {
      console.error("Lỗi đăng nhập:", error);
      res.render("auth/login", {
        title: "Đăng nhập",
        error: "Có lỗi xảy ra, vui lòng thử lại!",
      });
    }
  },

  // 3. ĐĂNG XUẤT
  // Xóa phiên đăng nhập và đưa về Trang chủ
  logout: function (req, res) {
    req.session.destroy(function () {
      res.redirect("/");
    });
  },
};

module.exports = authController;
