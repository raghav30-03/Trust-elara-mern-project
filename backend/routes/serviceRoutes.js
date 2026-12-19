const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const {
    newService,
    getServices,
    getServiceBySlug,
    deleteService,
    editService,
} = require("../controllers/authServices");

router.post("/add", authMiddleware, upload.single("image"), newService);

router.get("/", getServices);

router.get("/:slug", getServiceBySlug);

router.put("/edit/:slug", authMiddleware, upload.single("image"), editService);

router.delete("/delete/:slug", authMiddleware, deleteService);

module.exports = router;
