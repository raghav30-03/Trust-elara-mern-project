const express = require("express");

const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { login, register, getUsers } = require("../controllers/authUsers");

router.get("/", authMiddleware, getUsers);
router.post("/login", login);
router.post("/register", register);

module.exports = router;
