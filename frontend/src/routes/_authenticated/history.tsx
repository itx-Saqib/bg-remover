import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Download, Trash2, Clock, Image as ImageIcon, Shield, AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useHistory } from "@/hooks/use-history";
import { GradientButton } from "@/components/brand/GradientButton";
import { BeforeAfter } from "@/components/marketing/BeforeAfter";
import { downloadImage } from "@/lib/download";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [{ title: "History — SnapCut AI" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { history, isLoading, isError, refetch, clearHistory, isClearing } = useHistory();
  const [search, setSearch] = useState("");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleClear = () => {
    if (!window.confirm("Delete all your upload history? This cannot be undone.")) return;
    clearHistory();
    toast.success("History cleared");
  };

  const handleDownload = async (url: string, filename: string, id: string) => {
    try {
      setDownloadingId(id);
      await downloadImage(url, filename.replace(/\.[^/.]+$/, "") + "-transparent.png");
      toast.success("Download started successfully");
    } catch (e) {
      toast.error("Failed to download image");
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredHistory = history.filter((item) =>
    item.fileName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gradient-brand">History</h1>
          <p className="text-muted-foreground text-sm mt-1 flex items-center gap-1.5 flex-wrap">
            <Shield size={13} className="text-primary shrink-0" />
            Private to your account only. Images auto-delete after 24 hours.
          </p>
        </div>
        
        {history.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <input
                type="text"
                placeholder="Search files..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2 w-full sm:w-64 bg-white/5 border border-white/10 rounded-xl text-base md:text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>
            <button
              onClick={handleClear}
              disabled={isClearing}
              className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-colors disabled:opacity-50"
            >
              <Trash2 size={16} />
              <span className="hidden sm:inline">{isClearing ? "Clearing..." : "Clear"}</span>
            </button>
          </div>
        )}
      </div>

      {isError ? (
        <div className="mt-8 glass rounded-2xl p-8 text-center border-destructive/20 max-w-md mx-auto">
          <AlertCircle className="mx-auto text-destructive mb-3" size={28} />
          <p className="text-sm text-muted-foreground mb-4">Could not load your history. Please try again.</p>
          <GradientButton variant="outline" onClick={() => refetch()}>
            <RefreshCw size={14} /> Retry
          </GradientButton>
        </div>
      ) : isLoading ? (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass rounded-2xl overflow-hidden animate-pulse">
              <div className="aspect-video bg-white/5" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-white/10 rounded w-2/3" />
                <div className="h-3 bg-white/10 rounded w-1/3" />
                <div className="pt-2">
                  <div className="h-9 bg-white/10 rounded-xl w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : history.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 glass rounded-3xl p-12 text-center flex flex-col items-center max-w-2xl mx-auto"
        >
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6">
            <ImageIcon className="text-muted-foreground" size={32} />
          </div>
          <h2 className="text-xl font-semibold mb-2">No history yet</h2>
          <p className="text-muted-foreground mb-8 max-w-md">
            Images you process will automatically appear here. They are saved securely and auto-deleted after 24 hours.
          </p>
          <GradientButton asChild variant="brand">
            <Link to="/workspace">Create your first cutout</Link>
          </GradientButton>
        </motion.div>
      ) : filteredHistory.length === 0 ? (
        <div className="mt-12 text-center text-muted-foreground">
          No files matching "{search}"
        </div>
      ) : (
        <motion.div 
          layout
          className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence>
            {filteredHistory.map((item, index) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                key={item.id}
                className="glass rounded-2xl overflow-hidden flex flex-col group"
              >
                <div className="aspect-video relative overflow-hidden bg-black/20">
                  {item.originalUrl ? (
                    <BeforeAfter
                      before={item.originalUrl}
                      after={item.resultUrl}
                      alt={item.fileName}
                    />
                  ) : (
                    // Fallback if no original url (e.g. legacy data)
                    <div 
                      className="w-full h-full flex items-center justify-center"
                      style={{
                        backgroundImage: "conic-gradient(oklch(0.3 0.04 260) 0% 25%, oklch(0.22 0.045 262) 0% 50%, oklch(0.3 0.04 260) 0% 75%, oklch(0.22 0.045 262) 0% 100%)",
                        backgroundSize: "24px 24px",
                      }}
                    >
                      <img src={item.resultUrl} alt={item.fileName} className="max-h-full w-auto object-contain" />
                    </div>
                  )}
                </div>
                
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-medium text-sm truncate" title={item.fileName}>
                    {item.fileName}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1 mb-4">
                    <Clock size={12} />
                    <span>{new Date(item.createdAt).toLocaleString()}</span>
                  </div>
                  
                  <div className="mt-auto pt-2 border-t border-white/5">
                    <button 
                      onClick={() => handleDownload(item.resultUrl, item.fileName, item.id)}
                      disabled={downloadingId === item.id}
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-medium bg-white/5 hover:bg-white/10 transition-colors text-white disabled:opacity-50"
                    >
                      <Download size={16} className={downloadingId === item.id ? "animate-bounce" : ""} />
                      {downloadingId === item.id ? "Downloading..." : "Download HD"}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
