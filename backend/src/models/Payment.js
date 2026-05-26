import mongoose from "mongoose";
import { PLANS } from "../config/constants.js";

const PaymentSchema = new mongoose.Schema(
  {
    // New standard user reference field
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Backwards compatibility field
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    planId: {
      type: String,
      enum: Object.values(PLANS),
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    // New standard screenshot URL field
    screenshot: {
      type: String,
      required: true,
    },
    // Backwards compatibility field
    screenshotUrl: {
      type: String,
    },
    // Unique cryptographic SHA256 checksum of the receipt file to prevent reuse
    screenshotHash: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    // Billing period validations
    paymentMonth: {
      type: Number,
      required: true,
    },
    paymentYear: {
      type: Number,
      required: true,
    },
    // Payment workflow state
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "flagged"],
      default: "pending",
    },
    // Suspicious fraud flag
    flagged: {
      type: Boolean,
      default: false,
    },
    // Audit logs
    approvedAt: {
      type: Date,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Optional audit log for reject reason
    rejectionReason: {
      type: String,
      trim: true,
    }
  },
  {
    timestamps: true,
  }
);

// Map fields bidirectionally before validation to secure compatibility
PaymentSchema.pre("validate", function (next) {
  if (this.user && !this.userId) {
    this.userId = this.user;
  } else if (this.userId && !this.user) {
    this.user = this.userId;
  }

  if (this.screenshot && !this.screenshotUrl) {
    this.screenshotUrl = this.screenshot;
  } else if (this.screenshotUrl && !this.screenshot) {
    this.screenshot = this.screenshotUrl;
  }

  next();
});

const Payment = mongoose.model("Payment", PaymentSchema);
export default Payment;

