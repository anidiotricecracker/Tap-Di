const express = require("express");
const router = express.Router();
const homeController = require("../controllers/homeController");

// Trở về Trang chủ
router.get("/", homeController.getHomePage);

module.exports = router;
