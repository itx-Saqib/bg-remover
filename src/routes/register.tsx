import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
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
  fullName: z.string().trim().min(1, "Required").max(100),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "At least 6 characters").max(72),
});

type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — SnapCut AI" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (v: FormValues) => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: v.email,
      password: v.password,
      options: {
        emailRedirectTo: window.location.origin + "/dashboard",
        data: { full_name: v.fullName },
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account created — welcome to SnapCut AI!");
    navigate({ to: "/dashboard" });
  };

  const onGoogle = async () => {
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/dashboard" });
    if (res.error) toast.error(res.error.message ?? "Google sign-in failed");
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="glass rounded-3xl p-8">
          <h1 className="text-3xl font-display font-bold">Create your account</h1>
          <p className="text-sm text-muted-foreground mt-1">5 free removals every day. No credit card needed.</p>

          <GradientButton variant="ghost" className="w-full mt-6" onClick={onGoogle}>Continue with Google</GradientButton>
          <div className="flex items-center gap-3 my-6 text-xs text-muted-foreground">
            <div className="flex-1 h-px bg-white/10" /> OR <div className="flex-1 h-px bg-white/10" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Full name</label>
              <input {...register("fullName")} type="text" autoComplete="name"
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-primary" />
              {errors.fullName && <p className="text-xs text-destructive mt-1">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">Email</label>
              <input {...register("email")} type="email" autoComplete="email"
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-primary" />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">Password</label>
              <input {...register("password")} type="password" autoComplete="new-password"
                className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-primary" />
              {errors.password && <p className="text-xs text-destructive mt-1">{errors.password.message}</p>}
            </div>
            <GradientButton type="submit" variant="brand" className="w-full" disabled={loading}>
              {loading ? "Creating…" : "Create account"}
            </GradientButton>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-6">
            Already have one? <Link to="/login" className="text-accent">Sign in</Link>
          </p>
        </div>
      </div>
    </PageShell>
  );
}
