const cloudinary = require("cloudinary").v2;
const fs = require("fs");
const path = require("path");

const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const saveLocally = (buffer, folder, originalName) => {
  const safeName = `${Date.now()}-${originalName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const targetDir = path.join(process.cwd(), "uploads", folder);
  fs.mkdirSync(targetDir, { recursive: true });
  const targetPath = path.join(targetDir, safeName);
  fs.writeFileSync(targetPath, buffer);

  return {
    url: `/uploads/${folder}/${safeName}`,
    publicId: `local:${folder}/${safeName}`,
    resourceType: "raw",
  };
};

/**
 * Uploads a buffer to Cloudinary (or local uploads/ in dev if Cloudinary is not configured
 * or rejects uploads in development).
 * @param {Buffer} buffer
 * @param {Object} options
 * @param {string} options.folder
 * @param {string} options.originalName
 * @param {boolean} options.isPrivate - True for KYC and ownership documents
 */
const uploadAsset = async (
  buffer,
  { folder = "roomsplits", originalName = "file", isPrivate = false } = {}
) => {
  if (isCloudinaryConfigured) {
    try {
      return await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder,
            type: isPrivate ? "authenticated" : "upload",
            resource_type: "auto",
          },
          (error, result) => {
            if (error) return reject(error);
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
              resourceType: result.resource_type,
            });
          }
        );
        stream.end(buffer);
      });
    } catch (error) {
      if (process.env.NODE_ENV === "production") {
        throw error;
      }
      console.warn(
        `[Cloudinary] Upload failed (${error?.message || "unknown error"}); falling back to local uploads/${folder}.`
      );
      return saveLocally(buffer, folder, originalName);
    }
  }

  return saveLocally(buffer, folder, originalName);
};

module.exports = { cloudinary, uploadAsset };
