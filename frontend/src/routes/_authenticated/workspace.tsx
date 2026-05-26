import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { GradientButton } from "@/components/brand/GradientButton";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { processImage } from "@/lib/n8n";
import { downloadImage } from "@/lib/download";
import { useAuth } from "@/hooks/use-auth";
import { queryKeys } from "@/lib/query-keys";

export const Route = createFileRoute("/_authenticated/workspace")({
  head: () => ({ meta: [{ title: "Workspace — SnapCut AI" }] }),
  component: Workspace,
});

type Phase = "idle" | "uploading" | "processing" | "done" | "error";

function Workspace() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [phase, setPhase] = useState<Phase>("idle");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const reset = () => {
    setPhase("idle");
    setSelectedFile(null);
    setResultUrl(null);
    setErrorMsg(null);
  };

  const handleFile = useCallback((file: File) => {
    setSelectedFile(file);
    setResultUrl(null);
    setErrorMsg(null);
    setPhase("idle");
  }, []);

  const handleRemoveBackground = async () => {
    if (!selectedFile) return;

    try {
      setPhase("processing");

      // Call backend API through processImage function
      const result = await processImage({ file: selectedFile });

      setResultUrl(result.resultUrl);
      setPhase("done");
      toast.success("Background removed successfully!");

      // Invalidate query caches for instant updates across the application
      queryClient.invalidateQueries({ queryKey: queryKeys.credits(user?.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboardStats(user?.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.uploadsRecent(user?.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.history(user?.id) });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setErrorMsg(msg);
      setPhase("error");
      toast.error(msg);
    }
  };

  const handleDownload = async () => {
    if (!resultUrl) return;
    
    try {
      setIsDownloading(true);
      const filename = selectedFile 
        ? selectedFile.name.replace(/\.[^/.]+$/, "") + "-transparent.png" 
        : "snapcut-result.png";
      
      await downloadImage(resultUrl, filename);
      toast.success("Download started successfully");
    } catch (e) {
      toast.error("Failed to download image");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-display font-bold">Workspace</h1>
      <p className="text-muted-foreground text-sm mt-1">
        Drop, click, or paste an image to remove its background.
      </p>

      <div className="mt-8">
        <ImageUpload
          onFile={handleFile}
          processingPhase={phase}
          onReset={reset}
          externalError={phase === "error" ? errorMsg : null}
        />
      </div>

      {/* Action to start processing */}
      {selectedFile && phase === "idle" && (
        <div className="mt-6 flex justify-center">
          <GradientButton onClick={handleRemoveBackground} variant="cta">
            <Sparkles size={16} /> Remove Background
          </GradientButton>
        </div>
      )}

      {/* Result panel */}
      {(phase === "done" && resultUrl) && (
        <div className="mt-8 glass rounded-2xl overflow-hidden">
          <div className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground border-b border-white/5">
            Result — Transparent PNG
          </div>
          <div
            className="w-full aspect-video flex items-center justify-center"
            style={{
              backgroundImage:
                "conic-gradient(oklch(0.3 0.04 260) 0% 25%, oklch(0.22 0.045 262) 0% 50%, oklch(0.3 0.04 260) 0% 75%, oklch(0.22 0.045 262) 0% 100%)",
              backgroundSize: "24px 24px",
            }}
          >
            <img src={resultUrl} alt="Background removed result" className="max-h-72 w-auto object-contain" />
          </div>
        </div>
      )}

      {/* Action buttons */}
      {(phase === "done" || phase === "error") && (
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          {phase === "done" && resultUrl && (
            <GradientButton 
              variant="cta" 
              onClick={handleDownload} 
              disabled={isDownloading}
            >
              <Download size={16} className={isDownloading ? "animate-bounce" : ""} /> 
              {isDownloading ? "Downloading..." : "Download PNG"}
            </GradientButton>
          )}
          <GradientButton variant="outline" onClick={reset}>
            <RefreshCw size={16} /> Start over
          </GradientButton>
        </div>
      )}
    </div>
  );
}
