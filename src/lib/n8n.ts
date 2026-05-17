import { env, isN8nConfigured } from "./env";
import { supabase } from "@/integrations/supabase/client";

export type RemoveBackgroundInput = {
  originalUrl: string;
  bytes: number;
  width: number;
  height: number;
};

export type RemoveBackgroundResult = {
  resultUrl: string;
  uploadId: string;
};

/**
 * Calls the n8n `process-image` webhook with the user's bearer token.
 * n8n validates the JWT, calls the AI provider, and returns the result URL.
 */
export async function processImage(input: RemoveBackgroundInput): Promise<RemoveBackgroundResult> {
  if (!isN8nConfigured()) {
    throw new Error(
      "Background-removal pipeline is not configured yet. Set VITE_N8N_WEBHOOK_URL and add your AI provider key inside n8n.",
    );
  }
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error("You must be signed in.");

  const res = await fetch(env.n8nWebhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Background removal failed (${res.status}): ${text || "Unknown error"}`);
  }
  const json = (await res.json()) as Partial<RemoveBackgroundResult>;
  if (!json.resultUrl || !json.uploadId) {
    throw new Error("Background removal returned an invalid response.");
  }
  return json as RemoveBackgroundResult;
}
