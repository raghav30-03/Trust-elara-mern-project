const mongoose = require("mongoose");

const DEFAULT_MONGO_URI = "mongodb://127.0.0.1:27017/authdb";

// Cache the connection on the Node global so warm serverless instances reuse
// the same MongoDB connection instead of opening a new one on every request.
if (!global.__mongooseCache) {
    global.__mongooseCache = { conn: null, promise: null };
}

const cached = global.__mongooseCache;

mongoose.connection.on("disconnected", () => {
    cached.conn = null;
    cached.promise = null;
});

const connectDB = async () => {
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    if (cached.promise) {
        return cached.promise;
    }

    const mongoUri = process.env.MONGODB_URI || DEFAULT_MONGO_URI;

    cached.promise = mongoose
        .connect(mongoUri, {
            serverSelectionTimeoutMS: 10000,
            maxPoolSize: 10,
        })
        .then((connection) => {
            cached.conn = connection;
            console.log("mongodb connected");
            return connection;
        })
        .catch((error) => {
            cached.promise = null;
            cached.conn = null;
            throw error;
        });

    return cached.promise;
};

module.exports = connectDB;
