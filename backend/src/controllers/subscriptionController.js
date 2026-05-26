import Subscription from "../models/Subscription.js";
import Credits from "../models/Credits.js";
import response from "../utils/response.js";
import AppError from "../utils/appError.js";
import { PLANS, PLAN_DETAILS, CREDITS } from "../config/constants.js";
import { addCredits } from "../services/creditService.js";

/**
 * Get current user subscription plan
 * GET /api/subscription/current
 */
export const current = async (req, res, next) => {
  try {
    let sub = await Subscription.findOne({ user: req.user._id });

    if (!sub) {
      // Auto-provision if missing
      sub = await Subscription.create({
        user: req.user._id,
        planId: PLANS.FREE,
      });
    }

    const details = PLAN_DETAILS[sub.planId];

    return response.success(res, "Subscription details retrieved.", {
      subscription: {
        planId: sub.planId,
        name: details.name,
        price: details.price,
        status: sub.status,
        currentPeriodStart: sub.currentPeriodStart,
        currentPeriodEnd: sub.currentPeriodEnd,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upgrade user subscription plan (SaaS-style Mock checkout)
 * POST /api/subscription/upgrade
 */
export const upgrade = async (req, res, next) => {
  const { planId } = req.body;

  try {
    if (!planId || !Object.values(PLANS).includes(planId)) {
      return next(new AppError("Invalid subscription plan ID specified.", 400));
    }

    // Retrieve active record
    let sub = await Subscription.findOne({ user: req.user._id });
    if (!sub) {
      sub = new Subscription({ user: req.user._id });
    }

    if (sub.planId === planId && sub.status === "active") {
      return next(new AppError(`You are already subscribed to the ${planId} plan.`, 400));
    }

    // Transition plan
    sub.planId = planId;
    sub.status = "active";
    sub.currentPeriodStart = new Date();
    sub.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 Days

    // If Stripe or PayPal was integrated, we would verify checkout sessions here.
    // For now, we simulate success and award credit packages.
    const creditsAwarded = planId === PLANS.PRO ? CREDITS.DEFAULT_PRO_BALANCE : CREDITS.DEFAULT_FREE_BALANCE;

    await sub.save();
    
    // Add plan credits atomically
    const userCredits = await addCredits(req.user._id, creditsAwarded, true);

    return response.success(res, `Successfully upgraded to the ${PLAN_DETAILS[planId].name}!`, {
      subscription: {
        planId: sub.planId,
        name: PLAN_DETAILS[planId].name,
        price: PLAN_DETAILS[planId].price,
        status: sub.status,
        currentPeriodStart: sub.currentPeriodStart,
        currentPeriodEnd: sub.currentPeriodEnd,
      },
      credits: {
        balance: userCredits.balance,
      },
    });
  } catch (error) {
    next(error);
  }
};
