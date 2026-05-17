// Runtime-readable client env. All optional except Supabase.
// Missing values for n8n/Cloudinary/Razorpay produce friendly error states
// in the UI instead of crashes.
export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,

  cloudinaryCloudName: (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined) ?? "",
  cloudinaryUploadPreset: (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined) ?? "",

  n8nWebhookUrl: (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined) ?? "",

  razorpayKeyId: (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined) ?? "",
} as const;

export const isCloudinaryConfigured = () =>
  Boolean(env.cloudinaryCloudName && env.cloudinaryUploadPreset);

export const isN8nConfigured = () => Boolean(env.n8nWebhookUrl);

export const isRazorpayConfigured = () => Boolean(env.razorpayKeyId);
