const cloudinary = require("cloudinary").v2;

function assertCloudinaryConfigured() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        throw new Error(
            "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
        );
    }

    cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
    });
}

function uploadBufferToCloudinary(buffer, { folder, publicId } = {}) {
    assertCloudinaryConfigured();

    return new Promise((resolve, reject) => {
        const options = {
            folder,
            resource_type: "image",
        };

        if (publicId) {
            options.public_id = publicId;
            options.overwrite = true;
        }

        const uploadStream = cloudinary.uploader.upload_stream(
            options,
            (error, result) => {
                if (error) {
                    return reject(error);
                }
                resolve(result);
            },
        );

        uploadStream.end(buffer);
    });
}

module.exports = { uploadBufferToCloudinary };
