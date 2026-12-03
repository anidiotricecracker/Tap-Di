const express = require("express");
const router = express.Router();
const bookController = require("../controllers/bookController");

// Chi tiết sách
router.get("/:id", bookController.getBookDetail);

module.exports = router;
