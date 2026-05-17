import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { GradientButton } from "@/components/brand/GradientButton";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — SnapCut AI" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name").eq("id", user.id).single().then(({ data }) => {
      if (data) setFullName(data.full_name ?? "");
    });
  }, [user]);

  const save = async () => {
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", user.id);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Profile updated");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-display font-bold">Account settings</h1>
      <div className="mt-8 glass rounded-3xl p-6 space-y-4">
        <div>
          <label className="text-sm font-medium">Email</label>
          <input value={user?.email ?? ""} disabled className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 opacity-60" />
        </div>
        <div>
          <label className="text-sm font-medium">Full name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100}
            className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 outline-none focus:border-primary" />
        </div>
        <GradientButton variant="brand" onClick={save} disabled={loading}>
          {loading ? "Saving…" : "Save changes"}
        </GradientButton>
      </div>
    </div>
  );
}
