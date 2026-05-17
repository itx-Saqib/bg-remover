import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { GradientButton } from "@/components/brand/GradientButton";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { isRazorpayConfigured } from "@/lib/env";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/credits")({
  head: () => ({ meta: [{ title: "Credits — SnapCut AI" }] }),
  component: CreditsPage,
});

function CreditsPage() {
  const { data: packs } = useQuery({
    queryKey: ["credit_packs"],
    queryFn: async () => {
      const { data } = await supabase.from("credit_packs").select("*").eq("is_active", true).order("sort_order");
      return data ?? [];
    },
  });

  const buy = async (pack: { name: string; credits: number; price_paise: number }) => {
    if (!isRazorpayConfigured()) return toast.error("Razorpay not configured. Set VITE_RAZORPAY_KEY_ID.");
    try {
      await openRazorpayCheckout({
        amount: pack.price_paise,
        currency: "INR",
        name: "SnapCut AI",
        description: `${pack.name} · ${pack.credits} credits`,
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-display font-bold">Buy credits</h1>
      <p className="text-muted-foreground text-sm mt-1">Top up with one-time credit packs. Never expire.</p>

      <div className="mt-8 grid sm:grid-cols-3 gap-5">
        {packs?.map((p) => (
          <div key={p.id} className="glass rounded-3xl p-6">
            <h3 className="text-lg font-semibold">{p.name}</h3>
            <p className="mt-2 text-4xl font-display font-bold text-gradient-brand">{p.credits}</p>
            <p className="text-xs text-muted-foreground">credits</p>
            <p className="mt-4 text-2xl font-display font-bold">₹{(p.price_paise / 100).toFixed(0)}</p>
            <GradientButton variant="brand" className="w-full mt-4" onClick={() => buy(p)}>Buy now</GradientButton>
          </div>
        ))}
      </div>
    </div>
  );
}
