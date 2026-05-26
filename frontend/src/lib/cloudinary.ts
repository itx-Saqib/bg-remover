import { env, isCloudinaryConfigured } from "./env";

export type CloudinaryUploadResult = {
  secure_url: string;
  public_id: string;
  bytes: number;
  width: number;
  height: number;
  format: string;
};

export async function uploadToCloudinary(file: File): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to environment.",
    );
  }
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", env.cloudinaryUploadPreset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${env.cloudinaryCloudName}/image/upload`,
    { method: "POST", body: form },
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Cloudinary upload failed: ${text}`);
  }
  return (await res.json()) as CloudinaryUploadResult;
}
