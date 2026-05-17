import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { GradientButton } from "@/components/brand/GradientButton";
import { openRazorpayCheckout } from "@/lib/razorpay";
import { isRazorpayConfigured } from "@/lib/env";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/billing")({
  head: () => ({ meta: [{ title: "Billing — SnapCut AI" }] }),
  component: BillingPage,
});

function BillingPage() {
  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const { data } = await supabase.from("profiles").select("*").eq("id", u.user!.id).single();
      return data;
    },
  });

  const { data: txns } = useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      const { data } = await supabase.from("transactions").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const goPro = async () => {
    if (!isRazorpayConfigured()) return toast.error("Razorpay not configured. Set VITE_RAZORPAY_KEY_ID.");
    try {
      await openRazorpayCheckout({
        amount: 49900,
        currency: "INR",
        name: "SnapCut AI Pro",
        description: "Monthly subscription",
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-display font-bold">Billing</h1>
      <p className="text-muted-foreground text-sm mt-1">Manage your subscription and payment history.</p>

      <div className="mt-8 grid md:grid-cols-2 gap-4">
        <div className="glass rounded-3xl p-6">
          <h3 className="text-lg font-semibold">Current plan</h3>
          <p className="mt-2 text-4xl font-display font-bold">{profile?.plan === "pro" ? "Pro" : "Free"}</p>
          <p className="text-muted-foreground text-sm mt-2">
            {profile?.plan === "pro"
              ? "Unlimited removals · HD exports · Priority processing"
              : "5 free removals per day · Standard quality"}
          </p>
        </div>
        <div className="relative rounded-3xl p-[1px] bg-gradient-brand">
          <div className="rounded-3xl bg-background p-6">
            <h3 className="text-lg font-semibold">Upgrade to Pro</h3>
            <p className="mt-2 text-4xl font-display font-bold">₹499<span className="text-base font-normal text-muted-foreground">/mo</span></p>
            <GradientButton variant="brand" className="w-full mt-4" onClick={goPro}>Upgrade now</GradientButton>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-semibold mt-10">Payment history</h2>
      {!txns || txns.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No transactions yet.</p>
      ) : (
        <div className="mt-4 glass rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase tracking-widest text-muted-foreground">
              <tr className="border-b border-white/5">
                <th className="text-left p-4">Date</th>
                <th className="text-left p-4">Description</th>
                <th className="text-right p-4">Amount</th>
                <th className="text-right p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t.id} className="border-b border-white/5 last:border-0">
                  <td className="p-4">{new Date(t.created_at).toLocaleDateString()}</td>
                  <td className="p-4">{t.description ?? "—"}</td>
                  <td className="p-4 text-right">₹{(t.amount_paise / 100).toFixed(2)}</td>
                  <td className="p-4 text-right capitalize">{t.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
