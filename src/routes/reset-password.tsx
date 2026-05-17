import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageShell } from "@/components/layout/PageShell";
import { GradientButton } from "@/components/brand/GradientButton";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set new password — SnapCut AI" }] }),
  component: ResetPage,
});

function ResetPage() {
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) return toast.error("Password must be at least 6 characters.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated.");
    navigate({ to: "/dashboard" });
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="glass rounded-3xl p-8">
          <h1 className="text-3xl font-display font-bold">Set a new password</h1>
          <form onSubmit={onSubmit} className="space-y-4 mt-6">
            <input
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              type="password"
              required
              placeholder="New password"
              className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-primary"
            />
            <GradientButton type="submit" variant="brand" className="w-full" disabled={loading}>
              {loading ? "Updating…" : "Update password"}
            </GradientButton>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
