const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const {
    newCategory,
    getCategories,
    getCategoryBySlug,
    deleteCategory,
    editCategory,
} = require("../controllers/authCategories");

router.post("/add", authMiddleware, upload.single("image"), newCategory);

router.get("/", getCategories);

router.get("/:slug", getCategoryBySlug);

router.put("/edit/:slug", authMiddleware, upload.single("image"), editCategory);

router.delete("/delete/:slug", authMiddleware, deleteCategory);

module.exports = router;
