const multer = require("multer");

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4 MB (Vercel request bodies are capped at 4.5 MB)

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        if (!file.mimetype || !file.mimetype.startsWith("image/")) {
            return cb(new Error("Only image files are allowed"));
        }
        cb(null, true);
    },
});

module.exports = upload;
