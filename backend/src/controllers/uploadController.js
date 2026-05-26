import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import UploadHistory from "../models/UploadHistory.js";
import { removeBackground } from "../services/bgService.js";
import AppError from "../utils/appError.js";
import response from "../utils/response.js";
import { uploadToCloudinary } from "../services/cloudinaryService.js";
import { checkCredits, deductCredits } from "../services/creditService.js";
import { CREDITS } from "../config/constants.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const tempDir = path.join(__dirname, "../uploads");

/**
 * Retrieve user's background removal history
 * GET /api/upload/history
 */
export const getHistory = async (req, res, next) => {
  try {
    if (!req.user?._id) {
      return next(new AppError("Authentication required.", 401));
    }

    const history = await UploadHistory.find({ user: req.user._id })
      .select("-__v")
      .sort({ createdAt: -1 })
      .lean();

    return response.success(res, "Upload history retrieved.", { history });
  } catch (error) {
    next(error);
  }
};

/**
 * Clear user's background removal history
 * DELETE /api/upload/history
 */
export const clearHistory = async (req, res, next) => {
  try {
    if (!req.user?._id) {
      return next(new AppError("Authentication required.", 401));
    }

    await UploadHistory.deleteMany({ user: req.user._id });
    return response.success(res, "Upload history cleared successfully.");
  } catch (error) {
    next(error);
  }
};

/**
 * Primary AI Background Removal Pipeline
 * POST /api/upload/remove-bg
 */
export const removeBg = async (req, res, next) => {
  let originalFilePath = null;
  let processedFilePath = null;

  try {
    const userId = req.user._id;

    // 1. Transaction verification: check credit balance
    const hasCredits = await checkCredits(userId, CREDITS.BG_REMOVAL_COST);
    if (!hasCredits) {
      return next(new AppError("Insufficient credits. Please purchase more credits to process images.", 402));
    }

    // 2. Resolve image upload path (support both Multer multipart and Raw Binary Body streams)
    let fileName = "upload.png";
    let fileSize = 0;
    let mimeType = "image/png";

    if (req.file) {
      // Multipart Form Data upload
      originalFilePath = req.file.path;
      fileName = req.file.originalname;
      fileSize = req.file.size;
      mimeType = req.file.mimetype;
    } else if (Buffer.isBuffer(req.body)) {
      // Raw binary upload
      fileSize = req.body.length;
      mimeType = req.headers["content-type"] || "image/png";
      const ext = mimeType.split("/")[1] || "png";
      
      const uniqueSuffix = crypto.randomBytes(8).toString("hex");
      fileName = `upload-${Date.now()}.${ext}`;
      originalFilePath = path.join(tempDir, `binary-${Date.now()}-${uniqueSuffix}.${ext}`);
      
      // Write Buffer to temp file
      fs.writeFileSync(originalFilePath, req.body);
    } else {
      return next(new AppError("No image file provided. Please upload an image file.", 400));
    }

    console.log(`[Upload Pipeline] Processing file: ${fileName} (${fileSize} bytes) for user ${req.user.email}`);

    // 3. Process image background removal using ClipDrop service
    let processedBuffer;
    try {
      processedBuffer = await removeBackground(originalFilePath);
    } catch (aiError) {
      return next(aiError);
    }

    // Write processed buffer to a local temp file for Cloudinary upload
    const processedUniqueSuffix = crypto.randomBytes(8).toString("hex");
    processedFilePath = path.join(tempDir, `processed-${Date.now()}-${processedUniqueSuffix}.png`);
    fs.writeFileSync(processedFilePath, processedBuffer);

    // 4. Upload original and processed outputs to Cloudinary
    console.log("[Upload Pipeline] Saving assets to Cloudinary storage...");
    
    // originalFilePath and processedFilePath are auto-deleted inside uploadToCloudinary!
    const originalCloud = await uploadToCloudinary(originalFilePath, "snapcut/original");
    // Prevent double deletion checks
    originalFilePath = null; 

    const processedCloud = await uploadToCloudinary(processedFilePath, "snapcut/processed");
    processedFilePath = null;

    // 5. Deduct credit from user balance atomically
    await deductCredits(userId, CREDITS.BG_REMOVAL_COST);

    // 6. Record to database history
    const historyRecord = await UploadHistory.create({
      user: userId,
      originalUrl: originalCloud.url,
      processedUrl: processedCloud.url,
      originalPublicId: originalCloud.publicId,
      processedPublicId: processedCloud.publicId,
      fileName: fileName,
      fileSize: fileSize,
      mimeType: "image/png", // ClipDrop output is always transparent PNG
      width: processedCloud.width || originalCloud.width,
      height: processedCloud.height || originalCloud.height,
      creditsCost: CREDITS.BG_REMOVAL_COST,
    });

    console.log(`[Upload Pipeline] Process complete! Upload ID: ${historyRecord._id}`);

    // 7. Standardized response mapping to client state keys (resultUrl & uploadId)
    return response.success(res, "Background removed successfully!", {
      resultUrl: processedCloud.url,
      uploadId: historyRecord._id,
      originalUrl: originalCloud.url,
      creditsRemaining: req.user.credits ? req.user.credits.balance - 1 : null,
    });

  } catch (error) {
    // Graceful clean up of any orphaned local files if errors occur mid-stream
    if (originalFilePath && fs.existsSync(originalFilePath)) {
      try { fs.unlinkSync(originalFilePath); } catch (e) {}
    }
    if (processedFilePath && fs.existsSync(processedFilePath)) {
      try { fs.unlinkSync(processedFilePath); } catch (e) {}
    }
    next(error);
  }
};
