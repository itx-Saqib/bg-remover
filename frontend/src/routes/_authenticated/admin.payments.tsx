import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, X, ShieldAlert, Eye, Search, AlertCircle, FileText,
  User as UserIcon, Calendar, Coins, Loader2, ArrowLeft, ExternalLink, Filter
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { GradientButton } from "@/components/brand/GradientButton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/payments")({
  head: () => ({ meta: [{ title: "Admin Payments Review — SnapCut AI" }] }),
  component: AdminPaymentsPage,
});

function AdminPaymentsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  
  // Modals & Submitting States
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionId, setActionId] = useState<string | null>(null); // tracks loading button

  // 1. Fetch payments list from Admin API
  const { data: payments = [], isLoading, error } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: async () => {
      const data = await api.get<any>("/api/admin/payments");
      return data?.payments ?? [];
    },
    // Don't fetch if user is not admin
    enabled: user?.role === "admin",
  });

  // Guard: Verify Admin Authorization
  if (user && user.role !== "admin") {
    return (
      <div className="max-w-md mx-auto my-12 text-center space-y-6 glass p-8 rounded-3xl border-destructive/20 shadow-2xl">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive animate-pulse">
          <ShieldAlert size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold">Unauthorized Access</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your current account credentials ({user.email}) do not have permission to view administrative payment ledgers.
          </p>
        </div>
        <GradientButton asChild variant="outline" className="w-full rounded-xl">
          <Link to="/dashboard"><ArrowLeft size={14} /> Back to Dashboard</Link>
        </GradientButton>
      </div>
    );
  }

  const handleApprove = async (paymentId: string) => {
    try {
      setActionId(paymentId);
      
      const res: any = await api.post(`/api/admin/payments/${paymentId}/approve`);
      
      toast.success(`Payment approved successfully! ${res?.payment?.userId?.fullName || "User"} has been upgraded to Pro.`);
      
      // Update real-time statistics by invalidating cache queries
      queryClient.invalidateQueries({ queryKey: ["admin-payments"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
      queryClient.invalidateQueries({ queryKey: ["credits"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    } catch (e: any) {
      toast.error(e.message || "Failed to approve payment.");
    } finally {
      setActionId(null);
    }
  };

  const handleOpenRejectModal = (paymentId: string) => {
    setRejectingId(paymentId);
    setRejectionReason("");
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingId) return;

    try {
      setActionId(rejectingId);

      await api.post(`/api/admin/payments/${rejectingId}/reject`, {
        reason: rejectionReason.trim()
      });

      toast.warning("Payment verified as failed and successfully rejected.");
      setRejectingId(null);
      setRejectionReason("");
      
      // Invalidate queries to refresh dashboard
      queryClient.invalidateQueries({ queryKey: ["admin-payments"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
      queryClient.invalidateQueries({ queryKey: ["credits"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
    } catch (e: any) {
      toast.error(e.message || "Failed to reject payment.");
    } finally {
      setActionId(null);
    }
  };

  // Filtering Logic
  const filteredPayments = payments.filter((p: any) => {
    const matchesSearch = 
      p.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.userId?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.userId?.email?.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-gradient-brand">Payments Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Review manual JazzCash transfers, inspect screenshots, and approve user tier upgrades.</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between bg-white/[0.01] border border-white/5 p-4 rounded-3xl glass">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by User, Email, or Transaction ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/[0.02] border border-white/10 hover:border-white/20 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary rounded-2xl pl-10 pr-4 py-2.5 text-base md:text-sm transition-all"
          />
        </div>

        {/* Status Filters */}
        <div className="flex gap-1.5 overflow-x-auto self-start md:self-auto pb-1 md:pb-0">
          {(["all", "pending", "approved", "rejected"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all border cursor-pointer",
                statusFilter === status 
                  ? "bg-gradient-brand text-white border-primary shadow-lg shadow-primary/10" 
                  : "bg-white/5 text-muted-foreground border-white/5 hover:bg-white/10"
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Loading & Errors */}
      {isLoading && (
        <div className="glass rounded-3xl p-16 text-center border-white/5 flex flex-col items-center justify-center gap-4">
          <Loader2 size={36} className="text-primary animate-spin" />
          <p className="text-sm text-muted-foreground font-medium">Fetching payment request ledger...</p>
        </div>
      )}

      {error && (
        <div className="glass border-destructive/20 bg-destructive/5 rounded-3xl p-8 text-center text-sm text-destructive font-medium">
          Failed to fetch payment history database logs.
        </div>
      )}

      {/* Payment Table */}
      {!isLoading && !error && (
        <>
          {filteredPayments.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center text-sm text-muted-foreground border-white/5">
              No matching payment transactions found.
            </div>
          ) : (
            <div className="glass rounded-3xl overflow-hidden border-white/5 shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase tracking-widest text-muted-foreground bg-white/[0.02] border-b border-white/5">
                    <tr>
                      <th className="p-4 font-semibold">User details</th>
                      <th className="p-4 font-semibold">Transaction ID</th>
                      <th className="p-4 font-semibold text-center">Receipt</th>
                      <th className="p-4 font-semibold text-right">Plan & Amount</th>
                      <th className="p-4 font-semibold text-right">Status</th>
                      <th className="p-4 font-semibold text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredPayments.map((p: any) => (
                      <tr key={p._id} className="hover:bg-white/[0.01] transition-colors align-middle">
                        {/* User */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <span className="h-9 w-9 rounded-xl bg-gradient-brand text-white flex items-center justify-center shadow-md font-bold text-xs uppercase shrink-0">
                              {p.userId?.fullName ? p.userId.fullName.substring(0, 2) : "US"}
                            </span>
                            <div>
                              <div className="font-semibold text-foreground leading-normal flex items-center gap-1.5">
                                <UserIcon size={12} className="text-muted-foreground" /> {p.userId?.fullName || "Deleted User"}
                              </div>
                              <div className="text-[10px] text-muted-foreground font-mono">{p.userId?.email || "unknown@deleted.com"}</div>
                            </div>
                          </div>
                        </td>

                        {/* Transaction ID */}
                        <td className="p-4">
                          <div>
                            <span className="font-mono font-bold tracking-widest text-foreground text-sm">{p.transactionId}</span>
                            <span className="text-[10px] text-muted-foreground block font-medium flex items-center gap-1 mt-0.5">
                              <Calendar size={10} /> {new Date(p.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </td>

                        {/* Receipt Screenshot */}
                        <td className="p-4 text-center">
                          <button
                            onClick={() => setSelectedScreenshot(p.screenshotUrl)}
                            className="inline-flex items-center gap-1.5 text-xs text-primary font-bold hover:underline cursor-pointer bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-xl hover:bg-primary/20 transition-colors"
                          >
                            <Eye size={12} /> Inspect
                          </button>
                        </td>

                        {/* Plan & Amount */}
                        <td className="p-4 text-right">
                          <div className="font-bold text-gradient-brand">${p.amount.toFixed(2)}</div>
                          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-lg border border-primary/10 mt-1">
                            {p.planId}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="p-4 text-right">
                          <span className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider border",
                            p.status === "approved" && "bg-success/15 text-success border-success/10",
                            p.status === "pending" && "bg-amber-500/15 text-amber-500 border-amber-500/10 animate-pulse",
                            p.status === "rejected" && "bg-destructive/15 text-destructive border-destructive/10",
                          )}>
                            {p.status}
                          </span>
                          {p.status === "approved" && p.approvedBy && (
                            <span className="block text-[9px] text-muted-foreground mt-1">
                              Approved by {p.approvedBy.fullName.split(" ")[0]}
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-center">
                          {p.status === "pending" ? (
                            <div className="flex justify-center gap-2">
                              {/* Approve Button */}
                              <button
                                onClick={() => handleApprove(p._id)}
                                disabled={actionId !== null}
                                className="h-8 w-8 rounded-lg bg-success text-white flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 cursor-pointer shadow-md shadow-success/10"
                                title="Approve Upgrade"
                              >
                                {actionId === p._id ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Check size={14} strokeWidth={2.5} />
                                )}
                              </button>

                              {/* Reject Button */}
                              <button
                                onClick={() => handleOpenRejectModal(p._id)}
                                disabled={actionId !== null}
                                className="h-8 w-8 rounded-lg bg-destructive text-white flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 cursor-pointer shadow-md shadow-destructive/10"
                                title="Reject Payment"
                              >
                                <X size={14} strokeWidth={2.5} />
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground font-medium">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Screenshot Lightbox Modal */}
      <AnimatePresence>
        {selectedScreenshot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 backdrop-blur-sm cursor-zoom-out"
              onClick={() => setSelectedScreenshot(null)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-4xl max-h-[85vh] z-10 rounded-2xl overflow-hidden bg-background border border-white/10 flex flex-col"
            >
              <button 
                onClick={() => setSelectedScreenshot(null)}
                className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full hover:bg-black/80 transition-colors z-20 cursor-pointer"
              >
                <X size={16} />
              </button>
              <div className="p-2 overflow-auto flex items-center justify-center bg-zinc-950">
                <img src={selectedScreenshot} alt="Inspect payment receipt" className="max-w-full max-h-[75vh] object-contain rounded" />
              </div>
              <div className="px-4 py-3 bg-zinc-900 border-t border-white/5 flex items-center justify-between text-xs text-muted-foreground">
                <span>Receipt Verification Review Panel</span>
                <a href={selectedScreenshot} target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 font-semibold">
                  Open Direct Link <ExternalLink size={11} />
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reject Reason Dialog */}
      <AnimatePresence>
        {rejectingId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setRejectingId(null)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md rounded-3xl border border-white/10 bg-background/95 backdrop-blur-xl p-6 shadow-2xl z-10"
            >
              <button 
                onClick={() => setRejectingId(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              <h3 className="text-xl font-bold font-display flex items-center gap-2 mb-2">
                <AlertCircle size={18} className="text-destructive animate-bounce" /> Reject Payment Request
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Please provide the reason why this payment verification failed. An automated notification email will be sent explaining this failure to the user.
              </p>

              <form onSubmit={handleRejectSubmit} className="space-y-4">
                <textarea
                  required
                  placeholder="e.g. Invalid Transaction ID, funds not received, or receipt screenshot is unreadable."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  className="w-full bg-white/[0.02] border border-white/10 hover:border-white/20 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary rounded-2xl px-4 py-3 text-base md:text-sm transition-all"
                />
                
                <div className="flex gap-3 justify-end">
                  <GradientButton
                    type="button"
                    variant="ghost"
                    onClick={() => setRejectingId(null)}
                    disabled={actionId !== null}
                    className="rounded-xl text-xs py-5"
                  >
                    Cancel
                  </GradientButton>
                  <GradientButton
                    type="submit"
                    variant="brand"
                    disabled={actionId !== null}
                    className="bg-destructive hover:bg-destructive/80 text-white rounded-xl text-xs py-5"
                  >
                    {actionId !== null ? (
                      <>
                        <Loader2 size={12} className="animate-spin" /> Rejecting...
                      </>
                    ) : (
                      "Reject & Notify"
                    )}
                  </GradientButton>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
