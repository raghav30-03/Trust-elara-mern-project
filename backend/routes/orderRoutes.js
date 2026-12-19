const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { createOrder, getOrders } = require("../controllers/authOrder");

router.get("/", authMiddleware, getOrders);
router.post("/", createOrder);

module.exports = router;
