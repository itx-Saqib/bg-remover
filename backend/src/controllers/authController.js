import User from "../models/User.js";
import Subscription from "../models/Subscription.js";
import Credits from "../models/Credits.js";
import AppError from "../utils/appError.js";
import response from "../utils/response.js";
import { sendEmail } from "../utils/email.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { PLANS, CREDITS } from "../config/constants.js";

// Helper to sign tokens
const signAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "15m",
  });
};

const signRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || "7d",
  });
};

// Helper to set HTTP-only cookies and send standard response
const sendTokenResponse = async (user, statusCode, res, message) => {
  const accessToken = signAccessToken(user._id);
  const refreshToken = signRefreshToken(user._id);

  // Set refresh token expire date (7 days from now)
  const refreshTokenExpiry = new Date(
    Date.now() + (parseInt(process.env.JWT_REFRESH_EXPIRE) || 7) * 24 * 60 * 60 * 1000
  );

  // Append new refresh token to user refreshTokens list
  user.refreshTokens.push({ token: refreshToken, expiresAt: refreshTokenExpiry });
  
  // Clean up expired refresh tokens from database to save space
  user.refreshTokens = user.refreshTokens.filter(
    (rt) => rt.expiresAt > new Date()
  );

  await user.save();

  // Cookie options
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };

  const accessCookieOptions = {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000, // 15 mins
  };

  const refreshCookieOptions = {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  // Send cookies
  res.cookie("accessToken", accessToken, accessCookieOptions);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);

  // Return user info and access token (optional, cookies do the heavy lifting)
  return response.success(
    res,
    message,
    {
      user: {
        id: user._id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      accessToken,
    },
    statusCode
  );
};

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req, res, next) => {
  const { fullName, email, password } = req.body;

  try {
    // 1. Basic validation
    if (!fullName || !email || !password) {
      return next(new AppError("Please provide all required registration fields.", 400));
    }

    // 2. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return next(new AppError("An account with that email already exists.", 400));
    }

    // 3. Create user (password is hashed in pre-save hook)
    const user = await User.create({
      fullName,
      email,
      password,
    });

    // 4. Provision default Free Subscription Plan
    await Subscription.create({
      user: user._id,
      planId: PLANS.FREE,
    });

    // 5. Provision Signup Bonus Credits
    await Credits.create({
      user: user._id,
      balance: CREDITS.DEFAULT_FREE_BALANCE,
    });

    // 6. Generate session tokens and return success
    return sendTokenResponse(user, 201, res, "Account registered successfully!");
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // 1. Validation
    if (!email || !password) {
      return next(new AppError("Please provide email and password.", 400));
    }

    // 2. Query user with password explicitly selected
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return next(new AppError("Invalid email or password credentials.", 401));
    }

    // 3. Match passwords
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return next(new AppError("Invalid email or password credentials.", 401));
    }

    // 4. Return session
    return sendTokenResponse(user, 200, res, "Welcome back!");
  } catch (error) {
    next(error);
  }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      // Find the user with this active refresh token and remove it from array
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      await User.findByIdAndUpdate(decoded.id, {
        $pull: { refreshTokens: { token: refreshToken } },
      });
    }

    // Clear cookies on client side
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return response.success(res, "Signed out successfully.");
  } catch (error) {
    // Even if verification fails, clear cookies for security
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    return response.success(res, "Signed out successfully.");
  }
};

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
export const refresh = async (req, res, next) => {
  const { refreshToken } = req.cookies;

  if (!refreshToken) {
    return next(new AppError("No session token provided. Access denied.", 401));
  }

  try {
    // 1. Verify token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // 2. Find user
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new AppError("User not found.", 401));
    }

    // 3. Verify refresh token is registered in database
    const tokenExists = user.refreshTokens.some((rt) => rt.token === refreshToken);
    if (!tokenExists) {
      // Token is expired, compromised or already reused. Clear all user sessions as security measure.
      user.refreshTokens = [];
      await user.save();
      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");
      return next(new AppError("Compromised session. All sessions terminated.", 401));
    }

    // 4. Rotate refresh token (delete old one from array)
    user.refreshTokens = user.refreshTokens.filter((rt) => rt.token !== refreshToken);

    // 5. Send new access and refresh tokens
    return sendTokenResponse(user, 200, res, "Session refreshed.");
  } catch (error) {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    return next(new AppError("Expired or invalid session token. Please login again.", 401));
  }
};

/**
 * Forgot password - returns token
 * POST /api/auth/forgot-password
 */
export const forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  try {
    if (!email) {
      return next(new AppError("Please provide an email address.", 400));
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Return 200 for security to prevent email enumeration
      return response.success(
        res,
        "If that email exists in our records, a recovery link will be sent shortly."
      );
    }

    // Get reset token and save hashed version to DB
    const resetToken = user.getResetPasswordToken();
    await user.save();

    // Create reset URL (pointing to frontend reset password page)
    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetUrl = `${clientUrl}/reset-password?token=${resetToken}`;

    const message = `You are receiving this email because you (or someone else) requested a password reset for your SnapCut AI account.\n\nPlease click on the link below to reset your credentials:\n${resetUrl}\n\nThis recovery link is valid for 15 minutes.\n\nIf you did not request this, please ignore this email.`;

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Recovery</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f4f5;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background-color: #ffffff; border-radius: 12px; border: 1px solid #eaeaea; overflow: hidden;">
            <div style="text-align: center; padding: 30px 20px; border-bottom: 1px solid #eaeaea;">
              <h2 style="color: #111827; margin: 0; font-size: 24px; font-weight: 700;">SnapCut AI</h2>
            </div>
            <div style="background-color: #f9fafb; padding: 30px 20px;">
              <h3 style="color: #374151; margin-top: 0; font-size: 18px; text-align: center;">Password Recovery</h3>
              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 25px; text-align: center;">
                We received a request to reset the password for your SnapCut AI account. Click the button below to securely set up new credentials.
              </p>
              <div style="text-align: center; margin: 35px 0;">
                <a href="${resetUrl}" target="_blank" style="padding: 14px 28px; background-color: #7c3aed; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; display: inline-block;">Reset Password</a>
              </div>
              <p style="color: #6b7280; font-size: 14px; line-height: 1.5; margin-bottom: 0; text-align: center;">
                If you did not request this password reset, please ignore this email or contact support. This link will expire in 15 minutes for your security.
              </p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: "SnapCut AI - Password Recovery Request",
        message,
        html,
      });

      return response.success(
        res,
        "A password recovery link has been dispatched to your email."
      );
    } catch (err) {
      console.error(err);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      return next(new AppError("Recovery email could not be sent. Please try again later.", 500));
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Reset password
 * POST /api/auth/reset-password
 */
export const resetPassword = async (req, res, next) => {
  const { token, password } = req.body;

  try {
    if (!token || !password) {
      return next(new AppError("Token and password are required.", 400));
    }

    // Hash the token to match db representation
    const hashedToken = crypto
      .createHash("sha256")
      .update(token.trim())
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return next(new AppError("Invalid or expired password reset token.", 400));
    }

    // Set new password (will be hashed automatically in pre-save hook)
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    
    // Clear all previous active refresh tokens to force new logins on other devices
    user.refreshTokens = [];

    await user.save();

    return response.success(res, "Password reset successfully. You can now login with your new credentials.");
  } catch (error) {
    next(error);
  }
};
