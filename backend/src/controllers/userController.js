import User from "../models/User.js";
import Subscription from "../models/Subscription.js";
import Credits from "../models/Credits.js";
import UploadHistory from "../models/UploadHistory.js";
import { PLANS, CREDITS } from "../config/constants.js";
import AppError from "../utils/appError.js";
import response from "../utils/response.js";

/**
 * Get current authenticated user profile
 * GET /api/user/profile
 */
export const getProfile = async (req, res, next) => {
  try {
    // req.user is attached by the `protect` auth middleware
    return response.success(res, "Profile retrieved.", {
      user: {
        id: req.user._id,
        email: req.user.email,
        fullName: req.user.fullName,
        role: req.user.role,
        isVerified: req.user.isVerified,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update authenticated user profile fields
 * PATCH /api/user/update
 */
export const updateProfile = async (req, res, next) => {
  const { fullName, password } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return next(new AppError("User not found.", 404));
    }

    // Update full name if supplied
    if (fullName) {
      user.fullName = fullName;
    }

    // Update password if supplied (pre-save hook will hash it)
    if (password) {
      if (password.length < 6) {
        return next(new AppError("Password must be at least 6 characters.", 400));
      }
      user.password = password;
      // Terminate other sessions when password changes
      user.refreshTokens = [];
    }

    await user.save();

    return response.success(res, "Profile updated successfully.", {
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get dynamic dashboard statistics
 * GET /api/user/dashboard-stats
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Get subscription or auto-provision
    let sub = await Subscription.findOne({ user: userId });
    if (!sub) {
      sub = await Subscription.create({
        user: userId,
        planId: PLANS.FREE,
      });
    }

    // 2. Get credits or auto-provision
    let userCredits = await Credits.findOne({ user: userId });
    if (!userCredits) {
      userCredits = await Credits.create({
        user: userId,
        balance: CREDITS.DEFAULT_FREE_BALANCE,
      });
    }

    // 3. Count uploads in the current monthly period (billing cycle)
    const uploadsInCurrentPeriod = await UploadHistory.countDocuments({
      user: userId,
      createdAt: {
        $gte: sub.currentPeriodStart,
        $lte: sub.currentPeriodEnd,
      },
    });

    return response.success(res, "Dashboard stats retrieved successfully.", {
      stats: {
        currentPlan: sub.planId === PLANS.PRO ? "Pro" : "Free",
        creditsRemaining: userCredits.balance,
        totalUploadsRemaining: userCredits.balance, // 1 credit = 1 upload
        usedUploads: userCredits.totalUsed,
        monthlyUsage: uploadsInCurrentPeriod,
      },
    });
  } catch (error) {
    next(error);
  }
};
