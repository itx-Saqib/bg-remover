import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Coins, Zap, TrendingUp, Package, ArrowRight, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api";
import { GradientButton } from "@/components/brand/GradientButton";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_authenticated/credits")({
  head: () => ({ meta: [{ title: "Credits — SnapCut AI" }] }),
  component: CreditsPage,
});

/** Animated fill bar */
function ProgressBar({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 w-full rounded-full bg-white/10 overflow-hidden", className)}>
      <motion.div
        className="h-full rounded-full bg-gradient-brand"
        initial={{ width: "0%" }}
        animate={{ width: `${Math.min(value, 100)}%` }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
      />
    </div>
  );
}

/** Stat card */
function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  accent?: boolean;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: delay ?? 0, ease: "easeOut" }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="glass rounded-2xl p-6 flex flex-col gap-3 border-white/5"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">{label}</span>
        <span className={cn("w-8 h-8 rounded-xl grid place-items-center shadow-lg",
          accent ? "bg-gradient-brand text-white shadow-primary/20" : "bg-white/5")}>
          <Icon size={15} className={accent ? "text-white" : "text-muted-foreground"} />
        </span>
      </div>
      <p className={cn("text-3xl font-display font-bold", accent && "text-gradient-brand")}>{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </motion.div>
  );
}

function CreditsPage() {
  const { user } = useAuth();

  const { data: credits } = useQuery({
    queryKey: queryKeys.credits(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const data = await api.get<any>("/api/credits");
      return data?.credits ?? null;
    },
    refetchInterval: 5000, // Background updates fallback
  });

  // 2. Fetch user subscription details from custom backend Express API
  const { data: subscription } = useQuery({
    queryKey: queryKeys.subscription(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const data = await api.get<any>("/api/subscription/current");
      return data?.subscription ?? null;
    },
  });

  const isPro = subscription?.planId === "pro";
  const totalCredits = 10;
  const remaining = credits?.balance ?? 0;
  const used = credits?.totalUsed ?? 0;
  const usedPct = Math.min(100, Math.round((used / totalCredits) * 100));
  const remainingPct = Math.min(100, Math.round((remaining / totalCredits) * 100));

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-3xl font-display font-bold text-gradient-brand">Credits Balance & Usage</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Monitor your active API processing limits, historical usage patterns, and monthly allocations.
        </p>
      </motion.div>

      {/* Usage overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="glass rounded-3xl p-7 border-white/5 shadow-2xl"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Credit Usage Allocation</p>
            <h2 className="mt-1 text-2xl font-display font-bold flex items-end gap-1">
              <span>{remaining}</span>
              <span className="text-sm font-normal text-muted-foreground mb-1">/ {totalCredits} credits remaining</span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn(
              "rounded-full px-3.5 py-1 text-xs font-semibold uppercase border tracking-wider",
              isPro ? "bg-primary/10 text-primary border-primary/20" : "bg-white/5 text-muted-foreground border-white/5",
            )}>
              {isPro ? "⚡ Pro" : "Free"} Plan
            </span>
            <span className="text-xs text-muted-foreground">{remainingPct}% remaining</span>
          </div>
        </div>

        {/* Stacked progress bars */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5 font-medium">
              <span className="flex items-center gap-1.5"><TrendingUp size={12} /> Remaining Credits</span>
              <span>{remaining} credits ({remainingPct}%)</span>
            </div>
            <ProgressBar value={remainingPct} />
          </div>
          <div>
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5 font-medium">
              <span className="flex items-center gap-1.5"><Zap size={12} /> Credits Spent</span>
              <span>{used} credits ({usedPct}%)</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-highlight/60 to-highlight/40"
                initial={{ width: "0%" }}
                animate={{ width: `${Math.min(usedPct, 100)}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
              />
            </div>
          </div>
        </div>

        {/* Warning when running low */}
        {remainingPct < 20 && (
          <motion.div 
            initial={{ opacity: 0, y: 6 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.6 }}
            className="mt-5 flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-xs text-amber-200"
          >
            <ShieldAlert size={14} className="text-amber-400 shrink-0" />
            Your credits balance is running low. Please upgrade to Pro to acquire 10 monthly credits.
          </motion.div>
        )}
      </motion.div>

      {/* Stat cards */}
      <div className="grid sm:grid-cols-3 gap-5">
        <StatCard icon={Coins} label="Remaining" value={remaining} sub="Available balance" accent delay={0.15} />
        <StatCard icon={TrendingUp} label="Used" value={used} sub="Spent historically" delay={0.22} />
        <StatCard icon={Package} label="Total Allocation" value={totalCredits} sub={isPro ? "Pro monthly allotment" : "Free credit limit"} delay={0.3} />
      </div>

      {/* Upsell if free */}
      {!isPro && (
        <motion.div
          initial={{ opacity: 0, y: 16 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.35 }}
          className="relative overflow-hidden rounded-3xl p-px bg-gradient-brand shadow-xl"
        >
          <div className="rounded-[calc(1.5rem-1px)] bg-background px-8 py-6 flex flex-wrap items-center justify-between gap-6">
            <div className="absolute inset-0 bg-gradient-glow opacity-40 pointer-events-none" />
            <div className="relative space-y-1">
              <p className="font-bold text-lg">Need more processing power?</p>
              <p className="text-sm text-muted-foreground leading-relaxed">Upgrade to Pro for just <strong>$5/mo</strong> to instantly unlock 10 monthly credits, high definition output, and superfast processing!</p>
            </div>
            <GradientButton asChild variant="brand" className="relative cursor-pointer">
              <Link to="/billing">Upgrade to Pro <ArrowRight size={14} /></Link>
            </GradientButton>
          </div>
        </motion.div>
      )}
    </div>
  );
}
