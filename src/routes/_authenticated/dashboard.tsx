import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Upload, Image as ImageIcon, Coins, Crown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { GradientButton } from "@/components/brand/GradientButton";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — SnapCut AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return null;
      const { data } = await supabase.from("profiles").select("*").eq("id", u.user.id).single();
      return data;
    },
  });

  const { data: recent } = useQuery({
    queryKey: ["uploads", "recent"],
    queryFn: async () => {
      const { data } = await supabase.from("uploads").select("*").order("created_at", { ascending: false }).limit(6);
      return data ?? [];
    },
  });

  const stats = [
    { label: "Plan", value: profile?.plan === "pro" ? "Pro" : "Free", icon: Crown },
    { label: "Credits", value: profile?.credits_remaining ?? 0, icon: Coins },
    { label: "Total uploads", value: recent?.length ?? 0, icon: ImageIcon },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Welcome back{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""} 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">Ready to cut some backgrounds?</p>
        </div>
        <GradientButton asChild variant="brand"><Link to="/workspace"><Upload size={16} /> New removal</Link></GradientButton>
      </div>

      <div className="mt-8 grid sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-muted-foreground">{s.label}</span>
              <s.icon size={16} className="text-accent" />
            </div>
            <p className="mt-3 text-3xl font-display font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-semibold mt-10">Recent uploads</h2>
      {!recent || recent.length === 0 ? (
        <div className="mt-4 glass rounded-2xl p-10 text-center text-muted-foreground">
          No uploads yet. <Link to="/workspace" className="text-accent">Try your first one</Link>.
        </div>
      ) : (
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recent.map((u) => (
            <div key={u.id} className="glass rounded-2xl overflow-hidden">
              {u.result_url ? (
                <img src={u.result_url} alt="result" className="w-full aspect-square object-cover" loading="lazy" />
              ) : (
                <div className="w-full aspect-square grid place-items-center text-muted-foreground text-sm">{u.status}</div>
              )}
              <div className="p-3 text-xs text-muted-foreground">{new Date(u.created_at).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
