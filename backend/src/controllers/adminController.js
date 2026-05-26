import Payment from "../models/Payment.js";
import User from "../models/User.js";
import Subscription from "../models/Subscription.js";
import UploadHistory from "../models/UploadHistory.js";
import { addCredits } from "../services/creditService.js";
import { sendEmail } from "../utils/email.js";
import AppError from "../utils/appError.js";
import response from "../utils/response.js";
import { PLANS, CREDITS } from "../config/constants.js";

/**
 * Retrieve all manual payment submissions for review (Filter, Search, Pagination)
 * GET /api/admin/payments
 */
export const getAllPayments = async (req, res, next) => {
  try {
    const { search = "", status = "all", page = 1, limit = 10 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skipNum = (pageNum - 1) * limitNum;

    // 1. Compile Mongoose query filter
    let query = {};

    // Filter by status (including the virtual status "flagged")
    if (status !== "all") {
      if (status === "flagged") {
        query.flagged = true;
      } else {
        query.status = status;
      }
    }

    // Search term checks: transaction IDs, user full names, or user emails
    if (search.trim()) {
      const cleanSearch = search.trim();
      
      // Find user IDs whose profiles match search criteria
      const matchedUsers = await User.find({
        $or: [
          { fullName: { $regex: cleanSearch, $options: "i" } },
          { email: { $regex: cleanSearch, $options: "i" } }
        ]
      }).select("_id");

      const userIds = matchedUsers.map(u => u._id);

      query.$or = [
        { transactionId: { $regex: cleanSearch, $options: "i" } },
        { user: { $in: userIds } },
        { userId: { $in: userIds } }
      ];
    }

    const totalPayments = await Payment.countDocuments(query);

    const payments = await Payment.find(query)
      .populate("user", "fullName email")
      .populate("userId", "fullName email")
      .populate("approvedBy", "fullName email")
      .sort({ createdAt: -1 })
      .skip(skipNum)
      .limit(limitNum);

    return response.success(res, "All manual payment records retrieved.", {
      payments,
      pagination: {
        total: totalPayments,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(totalPayments / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Approve pending payment, upgrade plan, increment credits and send email
 * POST /api/admin/payments/:id/approve
 */
export const approvePayment = async (req, res, next) => {
  const { id } = req.params;

  try {
    const payment = await Payment.findById(id).populate("userId").populate("user");
    if (!payment) {
      return next(new AppError("Payment record not found.", 404));
    }

    if (payment.status !== "pending" && payment.status !== "flagged") {
      return next(new AppError(`This payment is already marked as '${payment.status}'.`, 400));
    }

    const targetUser = payment.user || payment.userId;
    if (!targetUser) {
      return next(new AppError("The user associated with this payment no longer exists.", 400));
    }

    // 1. Update Payment record (approving the transaction and clearing flags)
    payment.status = "approved";
    payment.flagged = false;
    payment.approvedAt = new Date();
    payment.approvedBy = req.user._id;
    await payment.save();

    // 2. Provision / Upgrade Subscription
    let sub = await Subscription.findOne({ user: targetUser._id });
    if (!sub) {
      sub = new Subscription({ user: targetUser._id });
    }

    sub.planId = payment.planId;
    sub.status = "active";
    sub.currentPeriodStart = new Date();
    sub.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 Days from now
    await sub.save();

    // 3. Atomically add 10 credits
    const creditsAwarded = payment.planId === PLANS.PRO ? CREDITS.DEFAULT_PRO_BALANCE : CREDITS.DEFAULT_FREE_BALANCE;
    const userCredits = await addCredits(targetUser._id, creditsAwarded, true);

    // 4. Send Confirmation Email to the User
    try {
      await sendEmail({
        email: targetUser.email,
        subject: "Your Pro plan has been activated successfully!",
        message: `Congratulations! Your payment has been verified and your Pro plan is active. We have added ${creditsAwarded} credits to your account.`,
        html: `
          <div style="font-family: sans-serif; padding: 25px; color: #1f2937; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h1 style="color: #10b981; font-size: 26px; font-weight: bold; margin: 0;">Subscription Activated! 🎉</h1>
              <p style="color: #6b7280; font-size: 14px; margin: 5px 0 0 0;">SnapCut AI Pro Tier</p>
            </div>
            
            <p>Hi ${targetUser.fullName || "User"},</p>
            <p>Great news! Your manual JazzCash payment for the <strong>Pro Plan</strong> has been reviewed and <strong>approved</strong> by our admin team.</p>
            
            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #15803d; font-size: 16px; border-b: 1px solid #bbf7d0; padding-bottom: 8px; margin-bottom: 12px;">Active subscription details</h3>
              <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #1e293b;">
                <tr>
                  <td style="padding: 6px 0; font-weight: 500;">Plan Name</td>
                  <td style="padding: 6px 0; text-align: right; font-weight: bold;">Pro Plan ($5/mo)</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-weight: 500;">Transaction ID</td>
                  <td style="padding: 6px 0; text-align: right; font-family: monospace;">${payment.transactionId}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-weight: 500;">Subscription Status</td>
                  <td style="padding: 6px 0; text-align: right; color: #16a34a; font-weight: 600;">Active ✅</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-weight: 500;">Credits Added</td>
                  <td style="padding: 6px 0; text-align: right; color: #6d28d9; font-weight: bold;">+${creditsAwarded} Credits ⚡</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-weight: 500; border-top: 1px dashed #bbf7d0; margin-top: 6px;">Total Balance</td>
                  <td style="padding: 12px 0 6px 0; text-align: right; font-weight: bold; color: #6d28d9; font-size: 16px;">${userCredits.balance} Credits</td>
                </tr>
              </table>
            </div>
            
            <p>You can now immediately start uploading images and removing backgrounds with high-resolution output, priority AI processing, and faster exports!</p>
            
            <div style="text-align: center; margin: 25px 0;">
              <a href="http://localhost:8080/workspace" style="display: inline-block; background: #6d28d9; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; box-shadow: 0 4px 6px -1px rgba(109, 40, 217, 0.3);">Launch Workspace</a>
            </div>
            
            <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 25px 0;" />
            <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">Thank you for supporting SnapCut AI! Enjoy creating.</p>
          </div>
        `
      });
    } catch (emailErr) {
      console.error("[Email Error] Failed to send activation email:", emailErr.message);
    }

    return response.success(res, "Payment approved and subscription activated.", {
      payment,
      subscription: {
        planId: sub.planId,
        status: sub.status,
      },
      credits: {
        balance: userCredits.balance,
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reject pending payment with reason
 * POST /api/admin/payments/:id/reject
 */
export const rejectPayment = async (req, res, next) => {
  const { id } = req.params;
  const { reason } = req.body;

  try {
    const payment = await Payment.findById(id).populate("userId").populate("user");
    if (!payment) {
      return next(new AppError("Payment record not found.", 404));
    }

    if (payment.status !== "pending" && payment.status !== "flagged") {
      return next(new AppError(`This payment is already marked as '${payment.status}'.`, 400));
    }

    const targetUser = payment.user || payment.userId;
    if (!targetUser) {
      return next(new AppError("The user associated with this payment no longer exists.", 400));
    }

    // 1. Update Payment status
    payment.status = "rejected";
    payment.flagged = false;
    payment.rejectionReason = reason || "The screenshot provided did not show a successful transaction to our account, or the transaction ID was incorrect or duplicate.";
    await payment.save();

    // 2. Send Rejection Email to the User
    try {
      await sendEmail({
        email: targetUser.email,
        subject: "Payment Verification Failed - SnapCut AI",
        message: `We were unable to verify your manual JazzCash payment for the Pro Plan. Transaction ID: ${payment.transactionId}. Reason: ${reason || "Incorrect details or screenshot."}`,
        html: `
          <div style="font-family: sans-serif; padding: 25px; color: #1f2937; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; background: #ffffff;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h1 style="color: #ef4444; font-size: 26px; font-weight: bold; margin: 0;">Verification Failed ❌</h1>
              <p style="color: #6b7280; font-size: 14px; margin: 5px 0 0 0;">SnapCut AI Pro Tier</p>
            </div>
            
            <p>Hi ${targetUser.fullName || "User"},</p>
            <p>We were unable to verify your manual JazzCash payment for the <strong>Pro Plan</strong>.</p>
            
            <div style="background: #fef2f2; border: 1px solid #fca5a5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin-top: 0; color: #b91c1c; font-size: 16px; border-b: 1px solid #fca5a5; padding-bottom: 8px; margin-bottom: 12px;">Verification status</h3>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Transaction ID:</strong> <span style="font-family: monospace;">${payment.transactionId}</span></p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Status:</strong> Rejected</p>
              <p style="margin: 8px 0 0 0; font-size: 14px; padding: 8px; background: #fff; border-radius: 4px; border: 1px solid #fca5a5; color: #7f1d1d;"><strong>Reason:</strong> ${reason || "The screenshot provided did not show a successful transaction to our account, or the transaction ID was incorrect or duplicate."}</p>
            </div>
            
            <p>Please double check the transaction ID and ensure that you uploaded a clear screenshot of the receipt showing a successful send to our JazzCash account. You can submit another upgrade request on the billing screen.</p>
            
            <div style="text-align: center; margin: 25px 0;">
              <a href="http://localhost:8080/billing" style="display: inline-block; background: #374151; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: bold;">Return to Billing</a>
            </div>
            
            <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 25px 0;" />
            <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">If you need assistance, please feel free to reach out to our help center.</p>
          </div>
        `
      });
    } catch (emailErr) {
      console.error("[Email Error] Failed to send rejection email:", emailErr.message);
    }

    return response.success(res, "Payment rejected successfully.", { payment });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin-only: retrieve all users' upload history (cross-tenant audit)
 * GET /api/admin/uploads/history
 */
export const getAllUploadHistory = async (req, res, next) => {
  try {
    const { search = "", page = 1, limit = 50 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skipNum = (pageNum - 1) * limitNum;

    let query = {};

    if (search.trim()) {
      const cleanSearch = search.trim();
      const matchedUsers = await User.find({
        $or: [
          { fullName: { $regex: cleanSearch, $options: "i" } },
          { email: { $regex: cleanSearch, $options: "i" } },
        ],
      }).select("_id");

      const userIds = matchedUsers.map((u) => u._id);
      query.$or = [
        { fileName: { $regex: cleanSearch, $options: "i" } },
        { user: { $in: userIds } },
      ];
    }

    const total = await UploadHistory.countDocuments(query);
    const history = await UploadHistory.find(query)
      .populate("user", "fullName email")
      .select("-__v")
      .sort({ createdAt: -1 })
      .skip(skipNum)
      .limit(limitNum)
      .lean();

    return response.success(res, "All upload history retrieved.", {
      history,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

