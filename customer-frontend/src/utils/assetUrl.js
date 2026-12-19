const assetBaseUrl = (import.meta.env.VITE_ASSET_BASE_URL || "http://localhost:3000").replace(/\/$/, "");

export function buildAssetUrl(filePath) {
    if (!filePath) return null;
    if (/^https?:\/\//i.test(filePath)) return filePath;

    const normalized = String(filePath).replace(/\\/g, "/").replace(/^\/+/, "");
    const withUploadsFolder = normalized.startsWith("uploads/") ? normalized : `uploads/${normalized}`;
    return `${assetBaseUrl}/${withUploadsFolder}`;
}

export function buildImageUrl(filePath) {
    return buildAssetUrl(filePath);
}
