// Runtime-readable client env. All optional except Supabase.
// Missing values produce friendly error states in the UI instead of crashes.
export const env = {
  cloudinaryCloudName: (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined) ?? "",
  cloudinaryUploadPreset: (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined) ?? "",

  apiUrl:
    (import.meta.env.VITE_API_URL as string | undefined) ??
    (import.meta.env.VITE_BACKEND_URL as string | undefined) ??
    "",
  backendUrl:
    (import.meta.env.VITE_API_URL as string | undefined) ??
    (import.meta.env.VITE_BACKEND_URL as string | undefined) ??
    "http://localhost:5000",
  jazzCashAccountNumber:
    (import.meta.env.VITE_JAZZCASH_ACCOUNT_NUMBER as string | undefined) ?? "",

  razorpayKeyId: (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined) ?? "",
} as const;

export const isCloudinaryConfigured = () =>
  Boolean(env.cloudinaryCloudName && env.cloudinaryUploadPreset);

export const isRazorpayConfigured = () => Boolean(env.razorpayKeyId);
