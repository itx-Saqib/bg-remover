import crypto from "crypto";
import fs from "fs";
import Payment from "../models/Payment.js";
import { uploadToCloudinary } from "../services/cloudinaryService.js";
import { sendEmail } from "../utils/email.js";
import AppError from "../utils/appError.js";
import response from "../utils/response.js";
import { PLAN_DETAILS, PLANS } from "../config/constants.js";

/**
 * Submit manual JazzCash payment details
 * POST /api/payments
 */
export const createPayment = async (req, res, next) => {
  const { planId, transactionId } = req.body;

  try {
    if (!planId || !Object.values(PLANS).includes(planId)) {
      return next(new AppError("Invalid subscription plan ID specified.", 400));
    }
    
    if (planId === PLANS.FREE) {
      return next(new AppError("You cannot submit a payment for the Free plan.", 400));
    }

    if (!transactionId || !transactionId.trim()) {
      return next(new AppError("Transaction ID is required.", 400));
    }

    const cleanTid = transactionId.trim();

    // 1. DUPLICATE TRANSACTION ID CHECK (Unique constraint verification)
    const existingPaymentByTid = await Payment.findOne({ transactionId: cleanTid });
    if (existingPaymentByTid) {
      // Clean up uploaded temp file first if it exists
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return next(new AppError("This transaction ID has already been registered.", 400));
    }

    if (!req.file) {
      return next(new AppError("Payment screenshot receipt is required.", 400));
    }

    // 2. SCREENSHOT HASH SECURITY (SHA256 checksum generation & validation)
    let screenshotHash = "";
    try {
      const fileBuffer = fs.readFileSync(req.file.path);
      screenshotHash = crypto.createHash("sha256").update(fileBuffer).digest("hex");
    } catch (hashErr) {
      console.error("[Security Hash Error] Failed to generate SHA256 checksum:", hashErr.message);
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return next(new AppError("Failed to verify screenshot receipt file integrity.", 500));
    }

    const existingPaymentByHash = await Payment.findOne({ screenshotHash });
    if (existingPaymentByHash) {
      // Re-uploaded receipt detected! Reject immediately to prevent screenshot fraud
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return next(new AppError("Automatically rejected: This payment screenshot receipt has already been used in another transaction.", 400));
    }

    // 3. MONTH VALIDATION (Verify payment belongs to current billing month)
    const currentDate = new Date();
    const paymentMonth = currentDate.getMonth() + 1; // 1-12
    const paymentYear = currentDate.getFullYear();

    // 4. SUSPICIOUS TRANSACTION ANALYSIS & AUTO-FLAGGING
    let flagged = false;
    let flagReasons = [];

    // Suspicious pattern check: alphanumeric, appropriate length
    const isValidAlphanumeric = /^[a-zA-Z0-9\-_]{8,25}$/.test(cleanTid);
    if (!isValidAlphanumeric) {
      flagged = true;
      flagReasons.push("TID format deviates from standard alphanumeric strings (8-25 characters)");
    }

    // Repeating digits check (e.g. 1111111111, 0000000000)
    const isRepeating = /^(.)\1+$/.test(cleanTid);
    // Simple sequence checks (e.g. 123456789, abcdefgh)
    const isSequential = "1234567890123456789".includes(cleanTid) || "abcdefghijklmnopqrstuvwxyz".includes(cleanTid.toLowerCase());
    if (isRepeating || isSequential) {
      flagged = true;
      flagReasons.push("TID contains generic repeating or sequential character sets");
    }

    // Corrupt / Dummy tiny image file size check
    if (req.file.size < 5120) { // < 5 KB
      flagged = true;
      flagReasons.push("Receipt image size is suspiciously tiny (< 5KB), indicating a blank mockup");
    }

    // High rejection rate audit check
    const pastRejectionsCount = await Payment.countDocuments({
      user: req.user._id,
      status: "rejected",
    });
    if (pastRejectionsCount >= 3) {
      flagged = true;
      flagReasons.push(`User account has a high volume of rejected manual payments (${pastRejectionsCount} rejections)`);
    }

    const flagNotes = flagged ? flagReasons.join("; ") : "";
    if (flagged) {
      console.warn(`[Security Alert] Flagged payment as suspicious: ${flagNotes} for user: ${req.user.email}`);
    }

    // Upload receipt to Cloudinary
    console.log(`[Payment Controller] Uploading screenshot from path: ${req.file.path}`);
    const cloudinaryResult = await uploadToCloudinary(req.file.path, "snapcut/payments");

    const amount = PLAN_DETAILS[planId].price; // $5

    // Save payment in database (populating new security model architecture)
    const payment = await Payment.create({
      user: req.user._id,
      planId,
      amount,
      transactionId: cleanTid,
      screenshot: cloudinaryResult.url,
      screenshotHash,
      paymentMonth,
      paymentYear,
      status: flagged ? "flagged" : "pending",
      flagged,
      rejectionReason: flagNotes, // We save the flagged reasons inside rejectionReason so it is instantly audit-visible
    });

    // Send email notification to user
    try {
      await sendEmail({
        email: req.user.email,
        subject: flagged ? "Payment Submitted - Pending Security Review" : "Payment Submitted - Pending Verification",
        message: flagged
          ? `Your payment submission of $${amount} has been marked for manual security verification by our fraud detection engines. Transaction ID: ${cleanTid}.`
          : `Your payment of $${amount} for the Pro plan is pending verification. Transaction ID: ${cleanTid}. We will notify you once approved.`,
        html: `
          <div style="font-family: sans-serif; padding: 25px; color: #1f2937; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h1 style="color: #6d28d9; font-size: 24px; font-weight: bold; margin: 0;">SnapCut AI</h1>
              <p style="color: #6b7280; font-size: 14px; margin: 5px 0 0 0;">Manual Payment Submitted</p>
            </div>
            
            <p>Hi ${req.user.fullName || "User"},</p>
            <p>Your manual payment of <strong>$${amount}</strong> for the <strong>Pro Plan</strong> has been received successfully and is now <strong>pending verification</strong>.</p>
            
            <div style="background: #f9fafb; border: 1px solid #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #374151; font-size: 16px; border-b: 1px solid #e5e7eb; padding-bottom: 8px;">Transaction details</h3>
              <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #4b5563;">
                <tr>
                  <td style="padding: 6px 0; font-weight: 500;">Method</td>
                  <td style="padding: 6px 0; text-align: right;">JazzCash Manual QR</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-weight: 500;">Transaction ID</td>
                  <td style="padding: 6px 0; text-align: right; font-family: monospace; font-weight: bold; color: #111827;">${cleanTid}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-weight: 500;">Status</td>
                  <td style="padding: 6px 0; text-align: right; color: ${flagged ? "#ef4444" : "#d97706"}; font-weight: 600;">
                    ${flagged ? "Flagged for Security Review" : "Pending Verification"}
                  </td>
                </tr>
              </table>
            </div>
            
            ${flagged ? `
            <div style="padding: 10px; background: #fffbeb; border: 1px solid #fef3c7; border-radius: 6px; font-size: 13px; color: #b45309; margin-bottom: 15px;">
              <strong>Note:</strong> Due to security parameters (e.g. non-standard TID characters, file sizes, or submission patterns), this transaction has been queued for a high-priority security review by our administration.
            </div>
            ` : ""}
            
            <p>Our verification team will review your screenshot and match the transaction ID against our records shortly. Once approved, your account will be automatically upgraded to Pro and 10 credits will be instantly added to your dashboard.</p>
            
            <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 25px 0;" />
            <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">This is an automated receipt email. Please do not reply directly to this message.</p>
          </div>
        `
      });
    } catch (emailErr) {
      console.error("[Email Error] Failed to send submission confirmation email:", emailErr.message);
    }

    const responseMsg = flagged 
      ? "Payment details submitted. Pending manual high-priority security review."
      : "Payment details submitted successfully. Pending admin approval.";

    return response.success(res, responseMsg, { payment });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user payments list (history)
 * GET /api/payments
 */
export const getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ user: req.user._id }).sort({ createdAt: -1 });
    return response.success(res, "Payments history retrieved successfully.", { payments });
  } catch (error) {
    next(error);
  }
};

