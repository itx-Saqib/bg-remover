import Credits from "../models/Credits.js";
import AppError from "../utils/appError.js";

/**
 * Checks if a user has sufficient credits
 * @param {String} userId Mongoose user ObjectId
 * @param {Number} cost Cost in credits (default 1)
 * @returns {Promise<Boolean>} True if sufficient
 */
export const checkCredits = async (userId, cost = 1) => {
  let userCredits = await Credits.findOne({ user: userId });
  
  if (!userCredits) {
    // If credit record doesn't exist, create it with free tier defaults
    userCredits = await Credits.create({ user: userId });
  }

  return userCredits.balance >= cost;
};

/**
 * Deduct credits from user balance atomically
 * @param {String} userId Mongoose user ObjectId
 * @param {Number} cost Cost in credits
 * @returns {Promise<Object>} Updated credit object
 */
export const deductCredits = async (userId, cost = 1) => {
  // Use findOneAndUpdate with $inc for atomic updates (avoids concurrent race conditions)
  const userCredits = await Credits.findOneAndUpdate(
    { user: userId, balance: { $gte: cost } },
    { 
      $inc: { 
        balance: -cost,
        totalUsed: cost
      } 
    },
    { new: true }
  );

  if (!userCredits) {
    throw new AppError("Insufficient credits. Please purchase more credits to continue.", 402);
  }

  console.log(`[Credits Engine] Deducted ${cost} credit(s). New balance: ${userCredits.balance}`);
  return userCredits;
};

/**
 * Add credits to user balance atomically
 * @param {String} userId Mongoose user ObjectId
 * @param {Number} amount Amount to add
 * @param {Boolean} isPurchase True if bought, false if promotional/bonus
 * @returns {Promise<Object>} Updated credit object
 */
export const addCredits = async (userId, amount, isPurchase = true) => {
  const updateObj = {
    $inc: { balance: amount }
  };

  if (isPurchase) {
    updateObj.$inc.totalPurchased = amount;
  } else {
    updateObj.$inc.totalEarned = amount;
  }

  const userCredits = await Credits.findOneAndUpdate(
    { user: userId },
    updateObj,
    { new: true, upsert: true }
  );

  console.log(`[Credits Engine] Added ${amount} credit(s). New balance: ${userCredits.balance}`);
  return userCredits;
};
