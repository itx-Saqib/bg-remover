import { env } from "./env";

export type RemoveBackgroundInput = {
  file?: File; // For file uploads
  imageBlob?: Blob; // For pasted images
};

export type RemoveBackgroundResult = {
  resultUrl: string;
  originalUrl: string;
  uploadId: string;
};

/**
 * Calls the backend Express API to remove background from an image
 * Uses the JWT token from auth to authenticate
 */
export async function processImage(input: RemoveBackgroundInput): Promise<RemoveBackgroundResult> {
  const backendUrl =
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_BACKEND_URL ||
    "http://localhost:5000";
  
  try {
    // Get the file data
    const fileData = input.file || input.imageBlob;
    if (!fileData) {
      throw new Error("No image file or blob provided");
    }

    // Get the auth token from localStorage (stored after login) if available
    const token = localStorage.getItem("authToken");

    // Create FormData for multipart upload
    const formData = new FormData();
    if (input.file) {
      formData.append("image", input.file);
    } else if (input.imageBlob) {
      formData.append("image", input.imageBlob, "pasted-image.png");
    }

    // Construct headers, dynamically adding Authorization Bearer if token exists
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    // Send to backend API
    const res = await fetch(`${backendUrl}/api/upload/remove-bg`, {
      method: "POST",
      headers,
      body: formData,
      credentials: "include",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      const errorMsg = errorData?.message || `Background removal failed (${res.status})`;
      throw new Error(errorMsg);
    }

    const json = await res.json();
    const result = (json.data || json) as Partial<RemoveBackgroundResult>;
    if (!result.resultUrl) {
      throw new Error("Backend returned invalid response");
    }

    return result as RemoveBackgroundResult;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    throw new Error(`Background removal failed: ${message}`);
  }
}
