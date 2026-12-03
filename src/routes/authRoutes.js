const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

// Đăng nhâppj
router.get("/register", authController.getRegisterPage);
router.post("/register", authController.postRegister);

// Đăng ký
router.get("/login", authController.getLoginPage);
router.post("/login", authController.postLogin);

// Đăng xuất
router.get("/logout", authController.logout);

module.exports = router;
