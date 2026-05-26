import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import AppError from "../utils/appError.js";
import fs from "fs";

/**
 * Upload an image from local filesystem to Cloudinary
 * @param {String} filePath Absolute path to local file
 * @param {String} folder Cloudinary folder name
 * @returns {Promise<Object>} Upload metadata
 */
export const uploadToCloudinary = async (filePath, folder = "snapcut") => {
  if (!isCloudinaryConfigured) {
    // If not configured, simulate by returning a local file or temporary public mock URL for developers
    console.warn("[Storage] Cloudinary not configured. Simulating successful upload.");
    return {
      url: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&auto=format&fit=crop", // placeholder image
      publicId: "mock_public_id",
      width: 800,
      height: 600,
      bytes: 120000,
      format: "png"
    };
  }

  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: folder,
      use_filename: true,
      unique_filename: true,
      overwrite: false,
      resource_type: "auto"
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
      format: result.format
    };
  } catch (error) {
    console.error(`[Cloudinary Upload Error]: ${error.message}`);
    throw new AppError(`Failed to upload image to cloud storage: ${error.message}`, 500);
  } finally {
    // Clean up local temp file after upload attempts
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error(`[Cleanup Error] Failed to delete local temp file ${filePath}: ${err.message}`);
      }
    }
  }
};

/**
 * Delete an image from Cloudinary by its public ID
 * @param {String} publicId Cloudinary public asset ID
 * @returns {Promise<Boolean>} True if deleted successfully
 */
export const deleteFromCloudinary = async (publicId) => {
  if (!isCloudinaryConfigured || !publicId || publicId === "mock_public_id") {
    console.log(`[Storage] Simulating asset deletion for publicId: ${publicId}`);
    return true;
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === "ok";
  } catch (error) {
    console.error(`[Cloudinary Delete Error]: ${error.message}`);
    // Log error but don't crash, as database state might be primary
    return false;
  }
};
