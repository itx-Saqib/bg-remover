import { env, isRazorpayConfigured } from "./env";

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id?: string;
  prefill?: { name?: string; email?: string };
  theme?: { color?: string };
  handler?: (response: { razorpay_payment_id: string; razorpay_order_id?: string; razorpay_signature?: string }) => void;
};

let scriptLoading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.Razorpay) return Promise.resolve();
  if (scriptLoading) return scriptLoading;
  scriptLoading = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load Razorpay checkout"));
    document.body.appendChild(s);
  });
  return scriptLoading;
}

export async function openRazorpayCheckout(opts: Omit<RazorpayOptions, "key">) {
  if (!isRazorpayConfigured()) {
    throw new Error("Razorpay is not configured. Set VITE_RAZORPAY_KEY_ID.");
  }
  await loadScript();
  if (!window.Razorpay) throw new Error("Razorpay failed to load.");
  const rzp = new window.Razorpay({ key: env.razorpayKeyId, ...opts });
  rzp.open();
}
