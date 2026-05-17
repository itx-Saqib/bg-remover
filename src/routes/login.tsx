import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { PageShell } from "@/components/layout/PageShell";
import { GradientButton } from "@/components/brand/GradientButton";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "At least 6 characters").max(72),
});

type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({ redirect: (s.redirect as string) || "/dashboard" }),
  head: () => ({ meta: [{ title: "Sign in — SnapCut AI" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { redirect } = useSearch({ from: "/login" });
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (v: FormValues) => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: v.email, password: v.password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back!");
    navigate({ to: redirect });
  };

  const onGoogle = async () => {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + redirect });
    if (res.error) toast.error(res.error.message ?? "Google sign-in failed");
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="glass rounded-3xl p-8">
          <h1 className="text-3xl font-display font-bold">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in to your SnapCut AI account.</p>

          <GradientButton variant="ghost" className="w-full mt-6" onClick={onGoogle}>Continue with Google</GradientButton>
          <div className="flex items-center gap-3 my-6 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-white/10" /> OR <div className="flex-1 h-px bg-white/10" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Email</label>
              <input {...register("email")} type="email" autoComplete="email"
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-primary" />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Password</label>
                <Link to="/forgot-password" className="text-xs text-accent">Forgot?</Link>
              </div>
              <input {...register("password")} type="password" autoComplete="current-password"
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-primary" />
              {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
            </div>
            <GradientButton type="submit" variant="brand" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </GradientButton>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-6">
            New here? <Link to="/register" className="text-accent">Create an account</Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
}
