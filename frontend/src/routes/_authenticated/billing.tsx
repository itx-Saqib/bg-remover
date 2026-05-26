import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, Zap, Star, CreditCard, Crown, ShieldCheck, ArrowRight, AlertCircle,
  Copy, CheckCircle, Upload as UploadIcon, Loader2, X, FileText, Calendar, Coins,
  ExternalLink, Info, HelpCircle
} from "lucide-react";
import { api } from "@/lib/api";
import { GradientButton } from "@/components/brand/GradientButton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_authenticated/billing")({
  head: () => ({ meta: [{ title: "Billing — SnapCut AI" }] }),
  component: BillingPage,
});

const FREE_FEATURES = [
  "10 background removal credits",
  "Standard quality output",
  "PNG, JPG, WEBP formats",
  "Auto-delete images after 24h",
];

const PRO_FEATURES = [
  "10 premium credits monthly",
  "HD & full-resolution exports",
  "Priority AI processing",
  "Advanced model access",
  "Ad-free experience",
  "Priority support",
];

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.45, delay: i * 0.12, ease: "easeOut" },
  }),
};

function FeatureList({ items, active }: { items: string[]; active: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((f) => (
        <li key={f} className="flex items-start gap-3 text-sm text-muted-foreground">
          <span className={cn(
            "mt-0.5 flex-shrink-0 w-5 h-5 rounded-full grid place-items-center animate-pulse",
            active ? "bg-primary/15 text-primary" : "bg-white/8 text-muted-foreground",
          )}>
            <Check size={11} strokeWidth={2.5} />
          </span>
          {f}
        </li>
      ))}
    </ul>
  );
}

function BillingPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Fetch user profile from Express backend
  const { data: subscription } = useQuery({
    queryKey: queryKeys.subscription(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const data = await api.get<any>("/api/subscription/current");
      return data?.subscription ?? null;
    },
    refetchInterval: 5000,
  });

  // 3. Fetch payment history from Express backend
  const { data: payments = [] } = useQuery({
    queryKey: queryKeys.payments(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const data = await api.get<any>("/api/payments");
      return data?.payments ?? [];
    },
    refetchInterval: 5000,
  });

  // 4. Fetch credits from Express backend
  const { data: credits } = useQuery({
    queryKey: queryKeys.credits(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      const data = await api.get<any>("/api/credits");
      return data?.credits ?? null;
    },
    refetchInterval: 5000,
  });

  const isPro = subscription?.planId === "pro";
  const jazzCashNumber =
    import.meta.env.VITE_JAZZCASH_ACCOUNT_NUMBER?.trim() || "";
  const jazzCashRecipient = "Muhammad Saqib Fareed - 1101";
  const jazzCashQrAmount = "Rs. 1,400";
  const jazzCashQrExpires = "May 28, 2026 at 07:05";

  useEffect(() => {
    if (modalOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [modalOpen]);

  const handleCopyNumber = () => {
    if (!jazzCashNumber) {
      toast.error("JazzCash number is not configured. Contact support.");
      return;
    }
    navigator.clipboard.writeText(jazzCashNumber);
    setCopied(true);
    toast.success("JazzCash account number copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File is too large. Max size is 10MB.");
        return;
      }
      setScreenshotFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!transactionId.trim()) {
      toast.error("Please enter the transaction ID.");
      return;
    }

    // Client-side regex checking standard alphanumeric transaction ID structure
    const tidPattern = /^[a-zA-Z0-9\-_]{8,25}$/;
    if (!tidPattern.test(transactionId.trim())) {
      toast.error("Invalid Transaction ID format. Must be 8-25 characters alphanumeric.");
      return;
    }

    if (!screenshotFile) {
      toast.error("Please upload the transaction screenshot.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("planId", "pro");
      formData.append("transactionId", transactionId.trim());
      formData.append("screenshot", screenshotFile);

      // Call manual verification backend endpoint
      const response: any = await api.post("/api/payments", formData);

      // Success alerts mapping flagged/pending messages from backend
      if (response?.payment?.status === "flagged") {
        toast.warning("Payment submitted! Queued for automatic security check.", {
          duration: 6000
        });
      } else {
        toast.success("Payment submitted successfully! Admin will verify your transaction shortly.");
      }

      setModalOpen(false);
      setTransactionId("");
      setScreenshotFile(null);
      setScreenshotPreview(null);
      
      // Invalidate queries to refresh listing in real-time
      queryClient.invalidateQueries({ queryKey: queryKeys.payments(user?.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.subscription(user?.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.credits(user?.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboardStats(user?.id) });
    } catch (e: any) {
      toast.error(e.message || "Failed to submit payment details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <h1 className="text-3xl font-display font-bold text-gradient-brand">Billing & Subscriptions</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your active plans, usage credits, and manual payment verification logs.</p>
        </div>
        
        {/* Credits Pill */}
        <div className="flex items-center gap-3 glass px-4 py-2.5 rounded-2xl border-white/5 shadow-lg">
          <span className="p-1.5 bg-gradient-brand rounded-xl text-white">
            <Coins size={16} />
          </span>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Available Credits</div>
            <div className="text-sm font-bold text-gradient-brand">{credits?.balance ?? 0} Credits</div>
          </div>
        </div>
      </motion.div>

      {/* Current plan badge */}
      {isPro && (
        <motion.div
          initial={{ opacity: 0, y: 12 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }}
          className="flex items-center gap-4 rounded-2xl border border-success/30 bg-success/10 px-5 py-4 shadow-lg shadow-success/5 backdrop-blur-md"
        >
          <Crown size={22} className="text-success animate-bounce shrink-0" />
          <div>
            <p className="text-sm font-semibold text-success flex items-center gap-1.5">
              SnapCut AI Pro Tier Subscribed
            </p>
            <p className="text-xs text-success/80">Your premium background remover is fully active. Go ahead and start processing your designs!</p>
          </div>
        </motion.div>
      )}

      {/* Plan cards */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Free card */}
        <motion.div 
          custom={0} 
          variants={cardVariants} 
          initial="hidden" 
          animate="visible"
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className={cn(
            "relative flex flex-col rounded-3xl border p-8 transition-all",
            !isPro ? "border-primary/40 bg-primary/5 shadow-xl shadow-primary/5" : "border-white/5 bg-surface/30 backdrop-blur-md",
          )}
        >
          {!isPro && (
            <span className="absolute -top-3 left-6 rounded-full bg-primary border border-primary/25 px-4 py-0.5 text-[9px] uppercase tracking-widest text-white font-semibold shadow-md">
              Active tier
            </span>
          )}
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/5 border border-white/5 px-3 py-1 text-xs font-semibold text-muted-foreground">Free</span>
          </div>
          <div className="mt-4 flex items-end gap-1">
            <span className="text-5xl font-display font-bold">$0</span>
            <span className="mb-1.5 text-base text-muted-foreground">/mo</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Perfect for casual background extraction.</p>
          <div className="my-5 h-px bg-white/5" />
          <FeatureList items={FREE_FEATURES} active={false} />
          <div className="mt-8">
            {isPro ? (
              <GradientButton asChild variant="ghost" className="w-full rounded-2xl">
                <Link to="/workspace">Go to Workspace</Link>
              </GradientButton>
            ) : (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-muted-foreground font-medium">
                <ShieldCheck size={16} className="text-success" />
                Current Active Plan
              </div>
            )}
          </div>
        </motion.div>

        {/* Pro card */}
        <motion.div 
          custom={1} 
          variants={cardVariants} 
          initial="hidden" 
          animate="visible"
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="relative flex flex-col"
        >
          {/* Premium Plan badge */}
          <div className="absolute -top-4 inset-x-0 flex justify-center z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-brand px-5 py-1 text-xs font-semibold text-white shadow-xl shadow-primary/30">
              <Star size={11} fill="currentColor" className="animate-spin-slow" /> Premium Plan
            </span>
          </div>
          {/* Gradient border */}
          <div className="rounded-3xl p-px bg-gradient-brand shadow-2xl shadow-primary/20 flex flex-col flex-1">
            <div className="rounded-[calc(1.5rem-1px)] bg-background flex flex-col flex-1 p-8">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 px-3 py-1 text-xs font-semibold">
                  <Zap size={10} fill="currentColor" /> Pro
                </span>
                {isPro && (
                  <span className="rounded-full bg-success/15 text-success border border-success/20 px-3 py-1 text-xs font-semibold">
                    Active
                  </span>
                )}
              </div>
              <div className="mt-4 flex items-end gap-1">
                <span className="text-5xl font-display font-bold text-gradient-brand">$5</span>
                <span className="mb-1.5 text-base text-muted-foreground">/mo</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">For commercial designers & power creators.</p>
              <div className="my-5 h-px bg-white/5" />
              <FeatureList items={PRO_FEATURES} active={true} />
              <div className="mt-8">
                {isPro ? (
                  <GradientButton variant="ghost" className="w-full rounded-2xl" onClick={() => toast.info("Your subscription is fully active. Go start removing backgrounds!")}>
                    <CreditCard size={15} /> Plan Active
                  </GradientButton>
                ) : (
                  <GradientButton variant="brand" className="w-full rounded-2xl shadow-lg shadow-primary/15" onClick={() => setModalOpen(true)}>
                    Upgrade to Pro <ArrowRight size={15} />
                  </GradientButton>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* JazzCash payment info block */}
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        transition={{ delay: 0.3 }}
        className="flex items-start gap-4 rounded-2xl border border-primary/10 bg-surface/30 backdrop-blur-md p-5 shadow-xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
        <AlertCircle size={20} className="text-primary shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <p className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
            Manual JazzCash Verification System
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            SnapCut AI operates using a <strong>secure manual payment gateway</strong>. We process payments solely via JazzCash at this time to provide frictionless service without complex card checks. Scan our QR code and send exactly <strong>Rs. 1,400</strong> (USD $5 equivalent) to <strong>Muhammad Saqib Fareed</strong>, then submit your transaction ID (TID) and receipt screenshot. Your Pro upgrade + <strong>10 credits</strong> will be approved after verification. QR codes expire periodically — check the checkout modal for the current expiry date.
          </p>
        </div>
      </motion.div>

      {/* Payment history */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.35 }}
        className="space-y-4"
      >
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FileText size={18} className="text-primary" /> Verification Logs & Billing History
        </h2>
        
        {payments.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center text-sm text-muted-foreground border-white/5 shadow-inner">
            No transaction records found. Upgrade to Pro using JazzCash to generate your billing history ledger!
          </div>
        ) : (
          <div className="glass rounded-3xl overflow-hidden border-white/5 shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase tracking-widest text-muted-foreground bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="p-4 font-semibold">Billing Date</th>
                    <th className="p-4 font-semibold">Transaction ID</th>
                    <th className="p-4 font-semibold text-center">Receipt</th>
                    <th className="p-4 font-semibold text-right">Plan & Amount</th>
                    <th className="p-4 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {payments.map((t: any) => (
                    <tr key={t._id} className="hover:bg-white/[0.01] transition-colors align-top">
                      <td className="p-4 text-muted-foreground font-medium flex items-center gap-2 shrink-0 pt-5">
                        <Calendar size={13} className="text-primary" /> {new Date(t.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 pt-5">
                        <div className="space-y-1.5">
                          <span className="font-mono font-bold text-foreground tracking-wider block">{t.transactionId}</span>
                          
                          {/* Admin rejection reasons / feedback shown cleanly to the user */}
                          {t.status === "rejected" && t.rejectionReason && (
                            <span className="inline-flex gap-1.5 items-start text-[10px] text-destructive bg-destructive/10 border border-destructive/20 p-2.5 rounded-xl max-w-[280px]">
                              <AlertCircle size={12} className="shrink-0 mt-0.5" />
                              <span><strong>Reason:</strong> {t.rejectionReason}</span>
                            </span>
                          )}
                          
                          {/* Flagged system warning shown cleanly to the user */}
                          {t.status === "flagged" && (
                            <span className="inline-flex gap-1.5 items-start text-[10px] text-purple-400 bg-purple-500/10 border border-purple-500/20 p-2.5 rounded-xl max-w-[280px]">
                              <Info size={12} className="shrink-0 mt-0.5 animate-pulse" />
                              <span><strong>Security Check:</strong> System flagged this transaction. Admin is auditing the receipt manual TID format now.</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-center pt-5">
                        <a 
                          href={t.screenshotUrl || t.screenshot} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center gap-1.5 text-xs text-primary bg-primary/10 border border-primary/20 hover:bg-primary/20 px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-colors shadow-sm"
                        >
                          <ExternalLink size={12} /> View File
                        </a>
                      </td>
                      <td className="p-4 text-right pt-5">
                        <div className="font-bold text-gradient-brand">${t.amount.toFixed(2)}</div>
                        <span className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground bg-white/5 border border-white/5 px-2 py-0.5 rounded mt-1 inline-block">
                          {t.planId}
                        </span>
                      </td>
                      <td className="p-4 text-right pt-5">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider border",
                          t.status === "approved" && "bg-success/15 text-success border-success/10",
                          t.status === "pending" && "bg-amber-500/15 text-amber-500 border-amber-500/10 animate-pulse",
                          t.status === "flagged" && "bg-purple-500/15 text-purple-400 border-purple-500/10 animate-pulse",
                          t.status === "rejected" && "bg-destructive/15 text-destructive border-destructive/10",
                        )}>
                          {t.status}
                        </span>
                        {t.approvedAt && (
                          <span className="block text-[9px] text-muted-foreground mt-1">
                            Approved {new Date(t.approvedAt).toLocaleDateString()}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>

      {/* JazzCash payment instructions modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/85 backdrop-blur-md"
              onClick={() => !submitting && setModalOpen(false)}
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-4xl rounded-3xl border border-white/10 bg-background/95 backdrop-blur-2xl p-6 md:p-8 shadow-2xl z-10 max-h-[92vh] overflow-y-auto"
            >
              {/* Close Button */}
              <button 
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="text-center mb-6">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary border border-primary/20 mb-3">
                  <Zap size={11} fill="currentColor" /> Pro Upgrade
                </span>
                <h3 className="text-2xl md:text-3xl font-bold font-display text-gradient-brand">Secure JazzCash Checkout</h3>
                <p className="text-muted-foreground text-xs mt-1">Submit manual payment proof to instantly unlock Pro features + 10 credits.</p>
              </div>

              {/* Two Column Grid */}
              <div className="grid md:grid-cols-12 gap-6 items-start">
                
                {/* Left Column: QR Code Visualizer */}
                <div className="md:col-span-5 space-y-4">
                  <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-zinc-950/80 p-5 flex flex-col items-center justify-center shadow-lg">
                    {/* Glowing blur effects */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
                    
                    <div className="w-full flex items-center justify-between mb-4 px-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
                        Scan To Pay
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono bg-white/5 px-2 py-0.5 rounded">JazzCash QR</span>
                    </div>

                    <div className="w-full text-center mb-3 space-y-0.5">
                      <p className="text-sm font-bold text-foreground">{jazzCashRecipient}</p>
                      <p className="text-xs text-muted-foreground">SnapCut AI</p>
                    </div>

                    <div className="relative group rounded-xl overflow-hidden bg-white p-3 shadow-2xl border border-white/5 transition-transform hover:scale-[1.01]">
                      <img 
                        src="/payments/jazzcash-qr.jpeg" 
                        alt="JazzCash QR Code for SnapCut AI — Rs. 1,400" 
                        className="w-48 h-48 md:w-56 md:h-56 object-contain rounded-lg"
                      />
                      <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity p-4 text-center">
                        <p className="text-[11px] text-white/90 mb-2 font-medium">Click to inspect receipt source</p>
                        <a 
                          href="/payments/jazzcash-qr.jpeg" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs bg-white text-black font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 hover:scale-105 transition-transform cursor-pointer"
                        >
                          <ExternalLink size={12} /> View Fullscreen
                        </a>
                      </div>
                    </div>

                    <p className="text-2xl font-black text-amber-500/90 mt-3">{jazzCashQrAmount}</p>

                    <p className="text-[10px] text-muted-foreground text-center mt-3 max-w-[220px] leading-relaxed">
                      Tap &quot;Scan QR&quot; in your JazzCash app and point the camera at this code.
                    </p>

                    <p className="text-[10px] text-muted-foreground/80 text-center mt-2 flex items-center justify-center gap-1">
                      <Calendar size={10} className="shrink-0" />
                      Expires {jazzCashQrExpires}
                    </p>
                  </div>

                  <div className="glass border-white/5 rounded-2xl p-4 text-center space-y-1.5">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Payment Amount</p>
                    <p className="text-2xl font-black text-gradient-brand">USD $5.00</p>
                    <p className="text-lg font-bold text-amber-500/90">{jazzCashQrAmount}</p>
                    <p className="text-[9px] text-muted-foreground">Scan the QR above for the exact JazzCash amount</p>
                  </div>
                </div>

                {/* Right Column: Steps & Submission Form */}
                <div className="md:col-span-7 space-y-6">
                  
                  {/* Step Guide List */}
                  <div className="glass border-white/5 rounded-2xl p-5 space-y-3.5">
                    <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-3 rounded-xl shadow-sm">
                      <div>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-widest block font-semibold">Transfer manually to number</span>
                        <span className="text-base font-bold tracking-wider text-foreground">{jazzCashNumber}</span>
                      </div>
                      <button 
                        onClick={handleCopyNumber}
                        type="button"
                        className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-primary hover:text-white transition-all cursor-pointer shadow"
                        title="Copy Mobile Number"
                      >
                        {copied ? <CheckCircle size={16} className="text-success" /> : <Copy size={16} />}
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="flex gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-[10px]">1</span>
                        <p className="text-muted-foreground leading-normal">Open your JazzCash mobile app or dial <strong>*786#</strong> from your mobile device.</p>
                      </div>
                      <div className="flex gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-[10px]">2</span>
                        <p className="text-muted-foreground leading-normal">Scan the QR code on the left, or select send money manually and enter our phone number above.</p>
                      </div>
                      <div className="flex gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-[10px]">3</span>
                        <p className="text-muted-foreground leading-normal">Complete the transaction for exactly <strong>{jazzCashQrAmount}</strong> (<strong>USD $5.00</strong>) and snap a screenshot of the confirmation.</p>
                      </div>
                      <div className="flex gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-[10px]">4</span>
                        <p className="text-muted-foreground leading-normal">Upload the screenshot below, input the unique 12-digit transaction ID (TID) and submit.</p>
                      </div>
                    </div>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmitPayment} className="space-y-4">
                    {/* Transaction ID */}
                    <div className="space-y-1.5">
                      <label htmlFor="transactionId" className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                        Transaction ID (TID)
                        <span className="text-[10px] text-muted-foreground font-normal">(12-digit unique reference)</span>
                      </label>
                      <input
                        type="text"
                        id="transactionId"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        placeholder="Enter your transaction ID"
                        required
                        disabled={submitting}
                        className="w-full bg-white/[0.02] border border-white/10 hover:border-white/20 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary rounded-xl px-4 py-3 text-base md:text-sm transition-all font-mono"
                      />
                    </div>

                    {/* Screenshot Uploader */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-muted-foreground block">Verification Screenshot</label>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        required
                        disabled={submitting}
                        className="hidden"
                      />
                      
                      {screenshotPreview ? (
                        <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video bg-black/30 flex items-center justify-center group shadow-inner">
                          <img src={screenshotPreview} alt="Screenshot receipt" className="max-h-full max-w-full object-contain" />
                          <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity gap-3">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={submitting}
                              className="px-3.5 py-2 bg-white text-black font-bold text-xs rounded-xl shadow hover:scale-105 transition-transform cursor-pointer"
                            >
                              Replace Receipt
                            </button>
                            <button
                              type="button"
                              onClick={() => { setScreenshotFile(null); setScreenshotPreview(null); }}
                              disabled={submitting}
                              className="px-3.5 py-2 bg-destructive text-white font-bold text-xs rounded-xl shadow hover:scale-105 transition-transform cursor-pointer"
                            >
                              Remove Image
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div 
                          onClick={() => !submitting && fileInputRef.current?.click()}
                          className="border border-dashed border-white/10 hover:border-primary/50 hover:bg-primary/[0.01] transition-all rounded-2xl p-6 text-center cursor-pointer space-y-2 group shadow-sm"
                        >
                          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-muted-foreground group-hover:text-primary group-hover:scale-110 transition-all">
                            <UploadIcon size={20} />
                          </div>
                          <div className="text-xs font-bold text-foreground">Click to upload transfer confirmation receipt</div>
                          <div className="text-[10px] text-muted-foreground">Supports PNG, JPG, JPEG or WEBP formats up to 10MB</div>
                        </div>
                      )}
                    </div>

                    {/* Security Disclaimer Info */}
                    <div className="flex gap-2 items-start text-[10px] text-muted-foreground bg-white/[0.01] p-3 rounded-xl border border-white/5 leading-relaxed">
                      <HelpCircle size={13} className="shrink-0 mt-0.5 text-primary" />
                      <span>
                        <strong>Security Safeguard:</strong> Re-uploading receipts, editing transaction confirmation images, or utilizing duplicate transaction IDs will result in automatic verification block and permanent account ban.
                      </span>
                    </div>

                    {/* Actions */}
                    <GradientButton 
                      type="submit" 
                      variant="brand" 
                      className="w-full py-6 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 mt-2 shadow-lg shadow-primary/10" 
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" /> Performing security & checksum integrity audits...
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={16} /> Submit Payment For Verification
                        </>
                      )}
                    </GradientButton>
                  </form>

                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
