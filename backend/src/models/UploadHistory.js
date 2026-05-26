import mongoose from "mongoose";

const UploadHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    originalUrl: {
      type: String,
      required: true,
    },
    processedUrl: {
      type: String,
      required: true,
    },
    originalPublicId: {
      type: String,
      default: null,
    },
    processedPublicId: {
      type: String,
      default: null,
    },
    fileName: {
      type: String,
      default: "untitled",
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    mimeType: {
      type: String,
      default: "image/png",
    },
    width: {
      type: Number,
      default: 0,
    },
    height: {
      type: Number,
      default: 0,
    },
    creditsCost: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

const UploadHistory = mongoose.model("UploadHistory", UploadHistorySchema);
export default UploadHistory;
