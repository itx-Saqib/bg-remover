export const PLANS = {
  FREE: "free",
  PRO: "pro",
};

export const PLAN_DETAILS = {
  [PLANS.FREE]: {
    name: "Free Plan",
    price: 0,
    monthlyCredits: 10,
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedFormats: ["image/png", "image/jpeg", "image/jpg", "image/webp"],
  },
  [PLANS.PRO]: {
    name: "Pro Plan",
    price: 5,
    monthlyCredits: 10,
    maxFileSize: 15 * 1024 * 1024, // 15MB
    allowedFormats: ["image/png", "image/jpeg", "image/jpg", "image/webp"],
  },
};

export const CREDITS = {
  BG_REMOVAL_COST: 1, // Deduct 1 credit per background removal
  DEFAULT_FREE_BALANCE: 10, // Default signup credit balance
  DEFAULT_PRO_BALANCE: 10, // Default pro package signup/purchase credits
};

export const ROLES = {
  USER: "user",
  ADMIN: "admin",
};

export const UPLOAD_LIMITS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // Global default 10MB
  ALLOWED_MIME_TYPES: ["image/png", "image/jpeg", "image/jpg", "image/webp"],
};
