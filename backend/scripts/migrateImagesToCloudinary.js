/**
 * Uploads the locally stored category/service images referenced by MongoDB to
 * Cloudinary and rewrites each document's `image` field to the secure URL.
 *
 * Usage:
 *   1. Run after migrateDbToAtlas.js.
 *   2. Ensure backend/.env has MONGODB_URI (Atlas) + CLOUDINARY_* variables.
 *   3. Run: npm run migrate:images
 *
 * Safe to re-run: documents with http(s) image URLs are skipped.
 */
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const mongoose = require("mongoose");
const { uploadBufferToCloudinary } = require("../utils/cloudinaryUpload");

const MONGODB_URI = process.env.ATLAS_MONGODB_URI || process.env.MONGODB_URI;
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");

const TARGETS = [
    { collection: "categories", folder: "elara/categories" },
    { collection: "service", folder: "elara/services" },
];

function makePublicId(fileName) {
    return path
        .parse(fileName)
        .name.replace(/[^a-zA-Z0-9_-]/g, "_")
        .slice(0, 100);
}

async function migrateImages() {
    if (!MONGODB_URI) {
        throw new Error(
            "MONGODB_URI (or ATLAS_MONGODB_URI) is missing. Add it to backend/.env.",
        );
    }

    if (!fs.existsSync(UPLOADS_DIR)) {
        throw new Error(`Uploads folder not found: ${UPLOADS_DIR}`);
    }

    const files = fs
        .readdirSync(UPLOADS_DIR)
        .filter((fileName) =>
            fs.statSync(path.join(UPLOADS_DIR, fileName)).isFile(),
        );
    const filesByLowerName = new Map(
        files.map((fileName) => [fileName.toLowerCase(), fileName]),
    );

    let conn;

    try {
        conn = await mongoose
            .createConnection(MONGODB_URI, { serverSelectionTimeoutMS: 20000 })
            .asPromise();

        console.log(`Connected to database "${conn.name}"`);
        console.log(
            `Found ${files.length} local file(s) in backend/uploads\n`,
        );

        let uploaded = 0;
        let skipped = 0;
        let missing = 0;

        for (const { collection, folder } of TARGETS) {
            const col = conn.db.collection(collection);
            const docs = await col.find({ image: { $exists: true, $nin: [null, ""] } }).toArray();

            console.log(`Collection "${collection}": ${docs.length} document(s) with image`);

            for (const doc of docs) {
                const currentImage = String(doc.image || "").trim();

                if (/^https?:\/\//i.test(currentImage)) {
                    skipped += 1;
                    console.log(`  - skip ${doc.slug || doc._id} (already a URL)`);
                    continue;
                }

                const normalized = currentImage.replace(/\\/g, "/");
                const baseName = path.posix.basename(normalized);
                const resolvedFileName =
                    files.includes(baseName)
                        ? baseName
                        : filesByLowerName.get(baseName.toLowerCase());

                if (!resolvedFileName) {
                    missing += 1;
                    console.warn(
                        `  ! missing local file for "${doc.slug || doc._id}": ${baseName}`,
                    );
                    continue;
                }

                const filePath = path.join(UPLOADS_DIR, resolvedFileName);
                const result = await uploadBufferToCloudinary(
                    fs.readFileSync(filePath),
                    {
                        folder,
                        publicId: makePublicId(resolvedFileName),
                    },
                );

                await col.updateOne(
                    { _id: doc._id },
                    { $set: { image: result.secure_url } },
                );

                uploaded += 1;
                console.log(
                    `  + ${doc.slug || doc._id} -> ${result.secure_url}`,
                );
            }
        }

        console.log(
            `\nDone. uploaded=${uploaded}, skipped=${skipped}, missing=${missing}`,
        );

        if (missing > 0) {
            console.warn(
                "Some images could not be found in backend/uploads. Check the warnings above.",
            );
        }
    } finally {
        if (conn) await conn.close();
    }
}

migrateImages().catch((error) => {
    console.error("\nImage migration failed:", error.message);
    process.exitCode = 1;
});
