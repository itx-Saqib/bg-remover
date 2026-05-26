import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { PageShell } from "@/components/layout/PageShell";
import { GradientButton } from "@/components/brand/GradientButton";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password — SnapCut AI" }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const { resetPasswordForEmail } = useAuth();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPasswordForEmail(email);
    setLoading(false);
    
    if (error) {
      return toast.error(error.message || "Failed to send reset link.");
    }
    
    setSent(true);
    toast.success("Recovery email sent successfully!");
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="glass rounded-3xl p-8">
          <h1 className="text-3xl font-display font-bold">Reset password</h1>
          {sent ? (
            <p className="mt-4 text-sm text-muted-foreground">
              If an account exists for <strong>{email}</strong>, a reset link is on its way.
            </p>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4 mt-6">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                placeholder="you@example.com"
                className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-base md:text-sm outline-none focus:border-primary"
              />
              <GradientButton type="submit" variant="brand" className="w-full" disabled={loading}>
                {loading ? "Sending…" : "Send reset link"}
              </GradientButton>
            </form>
          )}
          <p className="text-sm text-muted-foreground text-center mt-6">
            <Link to="/login" className="text-accent">Back to sign in</Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
}
