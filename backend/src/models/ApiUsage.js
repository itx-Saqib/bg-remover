import mongoose from "mongoose";

const ApiUsageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    index: true,
  },
  endpoint: {
    type: String,
    required: true,
  },
  method: {
    type: String,
    required: true,
  },
  statusCode: {
    type: Number,
    required: true,
  },
  durationMs: {
    type: Number,
    required: true,
  },
  ipAddress: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 30 * 24 * 60 * 60, // TTL index: auto-delete records after 30 days
  },
});

const ApiUsage = mongoose.model("ApiUsage", ApiUsageSchema);
export default ApiUsage;
