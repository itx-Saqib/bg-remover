import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [{ title: "History — SnapCut AI" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["uploads", "all"],
    queryFn: async () => {
      const { data } = await supabase.from("uploads").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-display font-bold">History</h1>
      <p className="text-muted-foreground text-sm mt-1">Your recent removals. Images auto-delete after 24 hours.</p>
      {isLoading ? (
        <div className="mt-10 text-muted-foreground">Loading…</div>
      ) : !data || data.length === 0 ? (
        <div className="mt-8 glass rounded-2xl p-10 text-center text-muted-foreground">
          Nothing here yet. <Link to="/workspace" className="text-accent">Create your first cutout</Link>.
        </div>
      ) : (
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.map((u) => (
            <div key={u.id} className="glass rounded-2xl overflow-hidden">
              {u.result_url ? (
                <a href={u.result_url} target="_blank" rel="noreferrer">
                  <img src={u.result_url} alt="result" className="w-full aspect-square object-cover" loading="lazy" />
                </a>
              ) : (
                <div className="aspect-square grid place-items-center text-sm text-muted-foreground">{u.status}</div>
              )}
              <div className="p-3 text-xs text-muted-foreground">{new Date(u.created_at).toLocaleString()}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
