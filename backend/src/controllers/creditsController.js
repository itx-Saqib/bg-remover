import Credits from "../models/Credits.js";
import response from "../utils/response.js";
import { CREDITS } from "../config/constants.js";

/**
 * Get current user credit balance
 * GET /api/credits
 */
export const getCredits = async (req, res, next) => {
  try {
    let userCredits = await Credits.findOne({ user: req.user._id });

    if (!userCredits) {
      // Auto-provision if missing
      userCredits = await Credits.create({
        user: req.user._id,
        balance: CREDITS.DEFAULT_FREE_BALANCE,
      });
    }

    return response.success(res, "Credits balance retrieved successfully.", {
      credits: {
        balance: userCredits.balance,
        totalPurchased: userCredits.totalPurchased,
        totalUsed: userCredits.totalUsed,
        totalEarned: userCredits.totalEarned,
      },
    });
  } catch (error) {
    next(error);
  }
};
