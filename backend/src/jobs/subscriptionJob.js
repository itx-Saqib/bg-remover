import cron from "node-cron";
import Subscription from "../models/Subscription.js";
import Credits from "../models/Credits.js";
import { PLANS, CREDITS } from "../config/constants.js";

export const startSubscriptionJob = () => {
  // Run every day at midnight
  cron.schedule("0 0 * * *", async () => {
    console.log("[Subscription Job] Running daily subscription check...");
    try {
      const now = new Date();
      
      // Find all subscriptions that have expired (currentPeriodEnd is in the past) and are active
      const expiredSubscriptions = await Subscription.find({
        status: "active",
        currentPeriodEnd: { $lt: now }
      });

      console.log(`[Subscription Job] Found ${expiredSubscriptions.length} expired subscriptions to process.`);

      for (const sub of expiredSubscriptions) {
        try {
          // Since it's a mock payment system and no actual recurring payments are set up, 
          // we'll simply extend the subscription for 30 days and reset credits
          sub.currentPeriodStart = new Date();
          sub.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // +30 days
          await sub.save();

          // Reset credits
          const creditsAwarded = sub.planId === PLANS.PRO ? CREDITS.DEFAULT_PRO_BALANCE : CREDITS.DEFAULT_FREE_BALANCE;
          
          await Credits.findOneAndUpdate(
            { user: sub.user },
            { 
              $set: { balance: creditsAwarded },
              // Option: Keep totalPurchased and totalEarned as lifetime totals, we only reset balance.
            },
            { upsert: true, new: true }
          );

          console.log(`[Subscription Job] Reset credits to ${creditsAwarded} for user ${sub.user} (Plan: ${sub.planId})`);
        } catch (error) {
          console.error(`[Subscription Job] Error processing subscription for user ${sub.user}:`, error);
        }
      }
      console.log("[Subscription Job] Finished daily subscription check.");
    } catch (error) {
      console.error("[Subscription Job] Error running job:", error);
    }
  });
};
