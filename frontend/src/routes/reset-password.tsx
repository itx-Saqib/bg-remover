import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { PageShell } from "@/components/layout/PageShell";
import { GradientButton } from "@/components/brand/GradientButton";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set new password — SnapCut AI" }] }),
  validateSearch: (search: Record<string, unknown>) => {
    return {
      token: (search.token as string) || "",
    }
  },
  component: ResetPage,
});

function ResetPage() {
  const { token } = Route.useSearch();
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();
  const { updateUserPassword } = useAuth();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) return toast.error("Password must be at least 6 characters.");
    setLoading(true);
    
    if (!token) {
      setLoading(false);
      return toast.error("Password recovery token is missing. Please request a new link.");
    }

    const { error } = await updateUserPassword(pw, token.trim());
    setLoading(false);
    if (error) return toast.error(error.message || "Failed to update password. Token might be invalid or expired.");
    
    toast.success("Password updated successfully");
    setIsSuccess(true);
    
    // Delayed smooth redirect
    setTimeout(() => {
      navigate({ to: "/login" });
    }, 2000);
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-4 py-20">
        <AnimatePresence mode="wait">
          {!isSuccess ? (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="glass rounded-3xl p-8"
            >
              <h1 className="text-3xl font-display font-bold">Set a new password</h1>
              <form onSubmit={onSubmit} className="space-y-4 mt-6">
                <div className="relative">
                  <input
                    value={pw}
                    onChange={(e) => setPw(e.target.value)}
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="New password"
                    className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-base md:text-sm outline-none focus:border-primary transition-all duration-300 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <GradientButton type="submit" variant="brand" className="w-full" disabled={loading}>
                  {loading ? "Updating…" : "Update password"}
                </GradientButton>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, type: "spring" }}
              className="glass rounded-3xl p-8 text-center space-y-4"
            >
              <div className="mx-auto w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-display font-bold text-white">Password Updated!</h2>
              <p className="text-muted-foreground">Redirecting you to sign in...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageShell>
  );
}
