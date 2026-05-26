import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Upload, Image as ImageIcon, Coins, Crown, Zap, TrendingUp,
  Loader2, ArrowRight, Sparkles, Plus
} from "lucide-react";
import { api } from "@/lib/api";
import { GradientButton } from "@/components/brand/GradientButton";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — SnapCut AI" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: queryKeys.dashboardStats(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const data = await api.get<any>("/api/user/dashboard-stats");
      return data?.stats ?? null;
    },
    refetchInterval: 5000,
  });

  // 3. Fetch recent uploads history
  const { data: recent, isLoading: recentLoading } = useQuery({
    queryKey: queryKeys.uploadsRecent(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const data = await api.get<any>("/api/upload/history");
      const history = data?.history ?? [];
      return history.slice(0, 6);
    },
  });

  const isPro = stats?.currentPlan === "Pro";
  const remaining = stats?.creditsRemaining ?? 0;
  const totalCredits = 10;
  const usedInCycle = Math.max(0, totalCredits - remaining);
  const remainingPct = Math.min(100, Math.round((remaining / totalCredits) * 100));
  const usedPct = Math.min(100, Math.round((usedInCycle / totalCredits) * 100));

  const statsCards = [
    {
      label: "Current Plan",
      value: stats?.currentPlan ?? "Free",
      sub: isPro ? "Premium features unlocked" : "Basic features. Click to upgrade.",
      icon: Crown,
      color: isPro ? "text-amber-400 bg-amber-400/10 border-amber-400/20" : "text-muted-foreground bg-white/5 border-white/5",
      isPlan: true,
    },
    {
      label: "Credits Remaining",
      value: `${remaining} Credits`,
      sub: "Available for processing",
      icon: Coins,
      color: "text-primary bg-primary/10 border-primary/20",
    },
    {
      label: "Total Uploads Remaining",
      value: `${remaining} Uploads`,
      sub: "1 upload = 1 credit",
      icon: Upload,
      color: "text-purple-400 bg-purple-400/10 border-purple-400/20",
    },
    {
      label: "Used Uploads",
      value: stats?.usedUploads ?? 0,
      sub: "Deducted historically",
      icon: ImageIcon,
      color: "text-blue-400 bg-blue-400/10 border-blue-400/20",
    },
    {
      label: "Monthly Usage",
      value: stats?.monthlyUsage ?? 0,
      sub: "Current billing period",
      icon: TrendingUp,
      color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-gradient-brand">Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Overview of your account usage and recent uploads.
          </p>
        </div>
        <GradientButton asChild variant="brand" className="shadow-lg shadow-primary/15 shrink-0 self-start sm:self-auto">
          <Link to="/workspace">
            <Plus size={16} /> New Background Removal
          </Link>
        </GradientButton>
      </motion.div>

      {/* Progress Bars & Upsell Card */}
      <div className="grid md:grid-cols-12 gap-6">
        {/* Progress Bars */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="md:col-span-8 glass rounded-3xl p-6 md:p-8 border-white/5 shadow-2xl relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Usage & Allocation Status</p>
              <h2 className="text-2xl font-bold mt-1">Active Billing Period Credits</h2>
            </div>
            <span className={cn(
              "rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wider border",
              isPro ? "bg-amber-400/10 text-amber-400 border-amber-400/20" : "bg-white/5 text-muted-foreground border-white/5"
            )}>
              {isPro ? "⚡ Pro" : "Free"} Tier
            </span>
          </div>

          <div className="space-y-6">
            {/* Credits Remaining */}
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5 font-medium">
                <span className="flex items-center gap-1.5"><Coins size={13} /> Credits Remaining</span>
                <span>{remaining} / {totalCredits} Credits ({remainingPct}%)</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-brand shadow-[0_0_8px_rgba(255,0,128,0.3)]"
                  initial={{ width: "0%" }}
                  animate={{ width: `${remainingPct}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>

            {/* Credits Spent */}
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5 font-medium">
                <span className="flex items-center gap-1.5"><Zap size={13} /> Credits Spent (This Cycle)</span>
                <span>{usedInCycle} / {totalCredits} Credits ({usedPct}%)</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 shadow-[0_0_8px_rgba(168,85,247,0.3)]"
                  initial={{ width: "0%" }}
                  animate={{ width: `${usedPct}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Dynamic Card (Upsell/Notification) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="md:col-span-4 rounded-3xl p-px bg-gradient-brand shadow-xl flex flex-col"
        >
          <div className="rounded-[calc(1.5rem-1px)] bg-background flex flex-col flex-1 p-6 justify-between relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-glow opacity-30 pointer-events-none" />
            <div className="space-y-2 relative">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                <Sparkles size={10} /> Upgrade Benefit
              </span>
              <h3 className="font-bold text-lg">
                {isPro ? "Thank you for supporting us!" : "Unlock Pro Quality"}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {isPro 
                  ? "You have full access to high definition outputs, priority AI processing queues, and advanced model structures."
                  : "Get 10 premium credits monthly, HD & full-resolution outputs, priority processing queue, and professional support."}
              </p>
            </div>
            
            <div className="mt-6 pt-4 border-t border-white/5 relative">
              {isPro ? (
                <GradientButton asChild variant="outline" className="w-full rounded-xl text-xs py-5">
                  <Link to="/billing">Manage Subscription <ArrowRight size={12} /></Link>
                </GradientButton>
              ) : (
                <GradientButton asChild variant="brand" className="w-full rounded-xl text-xs py-5 shadow-lg shadow-primary/15">
                  <Link to="/billing">Upgrade to Pro for $5/mo <ArrowRight size={12} /></Link>
                </GradientButton>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Stats Cards Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Account Overview</h2>
        
        {statsLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="glass rounded-2xl p-6 h-28 animate-pulse border-white/5" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {statsCards.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.08 }}
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className={cn(
                  "glass rounded-2xl p-5 flex flex-col justify-between border-white/5 transition-all shadow-md relative overflow-hidden",
                  s.isPlan && !isPro && "hover:border-primary/30"
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
                    {s.label}
                  </span>
                  <span className={cn("w-7 h-7 rounded-lg grid place-items-center border shrink-0", s.color)}>
                    <s.icon size={13} />
                  </span>
                </div>
                
                <div className="mt-4">
                  {s.isPlan && !isPro ? (
                    <Link to="/billing" className="group">
                      <p className="text-2xl font-black group-hover:text-primary transition-colors">
                        {s.value}
                      </p>
                      <p className="text-[9px] text-muted-foreground mt-0.5 leading-normal group-hover:underline">
                        {s.sub}
                      </p>
                    </Link>
                  ) : (
                    <>
                      <p className="text-2xl font-black text-foreground">
                        {s.value}
                      </p>
                      <p className="text-[9px] text-muted-foreground mt-0.5 leading-normal">
                        {s.sub}
                      </p>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Uploads Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight">Recent Uploads</h2>
          {recent && recent.length > 0 && (
            <Link to="/workspace" className="text-xs text-primary hover:underline font-semibold flex items-center gap-1">
              Go to Workspace <ArrowRight size={12} />
            </Link>
          )}
        </div>

        {recentLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass rounded-2xl aspect-video animate-pulse border-white/5" />
            ))}
          </div>
        ) : !recent || recent.length === 0 ? (
          <div className="glass rounded-3xl p-12 text-center text-sm text-muted-foreground border-white/5 shadow-inner">
            No image history found. <Link to="/workspace" className="text-primary hover:underline font-semibold">Upload your first image</Link> to get started!
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.map((u: any, i: number) => (
              <motion.div
                key={u._id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="glass rounded-2xl overflow-hidden border-white/5 group shadow-lg hover:border-white/10 transition-all flex flex-col"
              >
                <div className="relative aspect-video bg-zinc-950/60 overflow-hidden flex items-center justify-center border-b border-white/5">
                  {u.processedUrl ? (
                    <>
                      <img
                        src={u.processedUrl}
                        alt="Background Removed Result"
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                      {/* Fullscreen Overlay */}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <a
                          href={u.processedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-white text-black text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 hover:scale-105 transition-transform cursor-pointer shadow-md"
                        >
                          View Fullsize
                        </a>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Loader2 size={20} className="animate-spin text-primary" />
                      <span className="text-xs">Processing...</span>
                    </div>
                  )}
                </div>
                <div className="p-3 bg-white/[0.01] flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>Processed Design</span>
                  <span>{new Date(u.createdAt).toLocaleDateString()} {new Date(u.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
