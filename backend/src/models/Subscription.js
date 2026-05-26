import mongoose from "mongoose";
import { PLANS } from "../config/constants.js";

const SubscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // A user can only have one active subscription record
    },
    planId: {
      type: String,
      enum: Object.values(PLANS),
      default: PLANS.FREE,
    },
    status: {
      type: String,
      enum: ["active", "canceled", "incomplete", "past_due"],
      default: "active",
    },
    currentPeriodStart: {
      type: Date,
      default: Date.now,
    },
    currentPeriodEnd: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    },
    stripeSubscriptionId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Subscription = mongoose.model("Subscription", SubscriptionSchema);
export default Subscription;
