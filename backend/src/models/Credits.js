import mongoose from "mongoose";
import { CREDITS } from "../config/constants.js";

const CreditsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    balance: {
      type: Number,
      default: CREDITS.DEFAULT_FREE_BALANCE,
      min: [0, "Credits cannot drop below zero"],
    },
    totalPurchased: {
      type: Number,
      default: 0,
    },
    totalEarned: {
      type: Number,
      default: 0,
    },
    totalUsed: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Credits = mongoose.model("Credits", CreditsSchema);
export default Credits;
