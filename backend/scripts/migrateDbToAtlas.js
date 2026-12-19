/**
 * Copies the live local MongoDB database (authdb) to MongoDB Atlas.
 *
 * Usage:
 *   1. Fill in backend/.env (ATLAS_MONGODB_URI, optionally LOCAL_MONGODB_URI).
 *   2. Run: npm run migrate:db
 *
 * Collections are replaced on the target, so the script is safe to re-run.
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const mongoose = require("mongoose");

const LOCAL_URI =
    process.env.LOCAL_MONGODB_URI || "mongodb://127.0.0.1:27017/authdb";

const looksLocal = (uri) =>
    /(^|\/\/)(127\.0\.0\.1|localhost)(:|\/|$)/i.test(uri || "");

const TARGET_URI =
    process.env.ATLAS_MONGODB_URI ||
    (!looksLocal(process.env.MONGODB_URI) ? process.env.MONGODB_URI : "");

const COLLECTIONS = [
    "admin",
    "categories",
    "service",
    "users",
    "orders",
    "bookings",
];

async function migrate() {
    if (!TARGET_URI) {
        throw new Error(
            "Target Atlas URI is missing. Set ATLAS_MONGODB_URI (or MONGODB_URI) in backend/.env.",
        );
    }

    if (TARGET_URI === LOCAL_URI) {
        throw new Error(
            "Target and source URIs are the same. Set ATLAS_MONGODB_URI to your Atlas connection string.",
        );
    }

    console.log("Source :", LOCAL_URI.replace(/\/\/.*@/, "//***@"));
    console.log("Target :", TARGET_URI.replace(/\/\/.*@/, "//***@"));

    let localConn;
    let targetConn;

    try {
        localConn = await mongoose
            .createConnection(LOCAL_URI, { serverSelectionTimeoutMS: 15000 })
            .asPromise();
        targetConn = await mongoose
            .createConnection(TARGET_URI, { serverSelectionTimeoutMS: 20000 })
            .asPromise();

        console.log(
            `Connected. Copying database "${localConn.name}" -> "${targetConn.name}"`,
        );

        for (const collectionName of COLLECTIONS) {
            const sourceCollection = localConn.db.collection(collectionName);
            const targetCollection = targetConn.db.collection(collectionName);

            const docs = await sourceCollection.find({}).toArray();
            await targetCollection.deleteMany({});

            if (docs.length > 0) {
                await targetCollection.insertMany(docs, { ordered: true });
            }

            console.log(
                `  ${collectionName.padEnd(12)} copied ${docs.length} document(s)`,
            );
        }

        console.log("\nMigration complete.");
    } finally {
        if (localConn) await localConn.close();
        if (targetConn) await targetConn.close();
    }
}

migrate().catch((error) => {
    console.error("\nDatabase migration failed:", error.message);
    process.exitCode = 1;
});
