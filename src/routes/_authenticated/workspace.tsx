import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { Upload, Download, RefreshCw, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { processImage } from "@/lib/n8n";
import { isCloudinaryConfigured, isN8nConfigured } from "@/lib/env";
import { GradientButton } from "@/components/brand/GradientButton";

export const Route = createFileRoute("/_authenticated/workspace")({
  head: () => ({ meta: [{ title: "Workspace — SnapCut AI" }] }),
  component: Workspace,
});

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

function Workspace() {
  const [phase, setPhase] = useState<"idle" | "uploading" | "processing" | "done" | "error">("idle");
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const reset = () => {
    setPhase("idle");
    setOriginalPreview(null);
    setResultUrl(null);
    setErrorMsg(null);
  };

  const handleFile = useCallback(async (file: File) => {
    if (!ACCEPT.includes(file.type)) return toast.error("Use PNG, JPG, or WEBP.");
    if (file.size > MAX_BYTES) return toast.error("File must be 10 MB or smaller.");

    setOriginalPreview(URL.createObjectURL(file));
    setResultUrl(null);
    setErrorMsg(null);

    try {
      setPhase("uploading");
      const up = await uploadToCloudinary(file);

      setPhase("processing");
      const res = await processImage({
        originalUrl: up.secure_url,
        bytes: up.bytes,
        width: up.width,
        height: up.height,
      });

      setResultUrl(res.resultUrl);
      setPhase("done");
      toast.success("Background removed!");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setErrorMsg(msg);
      setPhase("error");
      toast.error(msg);
    }
  }, []);

  const onInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) void handleFile(f);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void handleFile(f);
  };

  const notConfigured = !isCloudinaryConfigured() || !isN8nConfigured();

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-display font-bold">Workspace</h1>
      <p className="text-muted-foreground text-sm mt-1">Drop an image to remove its background.</p>

      {notConfigured && (
        <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex gap-3">
          <AlertCircle className="text-amber-400 shrink-0" size={20} />
          <div className="text-sm">
            <p className="font-semibold text-amber-200">Pipeline not fully configured</p>
            <p className="text-amber-200/80 mt-1">
              Set <code className="font-mono">VITE_CLOUDINARY_CLOUD_NAME</code>, <code className="font-mono">VITE_CLOUDINARY_UPLOAD_PRESET</code>, and <code className="font-mono">VITE_N8N_WEBHOOK_URL</code>. See <code className="font-mono">N8N_SETUP.md</code>.
            </p>
          </div>
        </div>
      )}

      {phase === "idle" || phase === "error" ? (
        <label
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`mt-8 block rounded-3xl border-2 border-dashed p-12 text-center cursor-pointer transition-all ${dragOver ? "border-primary bg-white/5" : "border-white/15 hover:border-white/25"}`}
        >
          <input type="file" accept={ACCEPT.join(",")} onChange={onInput} className="hidden" />
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-brand grid place-items-center glow-ring">
            <Upload size={28} className="text-white" />
          </div>
          <p className="mt-5 font-semibold">Drop an image, or click to browse</p>
          <p className="text-xs text-muted-foreground mt-2">PNG · JPG · WEBP · up to 10 MB · max 5000×5000</p>
          {phase === "error" && errorMsg && (
            <p className="mt-4 text-sm text-destructive">{errorMsg}</p>
          )}
        </label>
      ) : (
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground border-b border-white/5">Original</div>
            {originalPreview && <img src={originalPreview} alt="original" className="w-full aspect-square object-contain bg-black/40" />}
          </div>
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-4 py-3 text-xs uppercase tracking-widest text-muted-foreground border-b border-white/5">Result</div>
            <div
              className="w-full aspect-square grid place-items-center"
              style={{
                backgroundImage:
                  "conic-gradient(oklch(0.3 0.04 260) 0% 25%, oklch(0.22 0.045 262) 0% 50%, oklch(0.3 0.04 260) 0% 75%, oklch(0.22 0.045 262) 0% 100%)",
                backgroundSize: "24px 24px",
              }}
            >
              {phase === "uploading" && <p className="text-sm text-muted-foreground animate-pulse">Uploading…</p>}
              {phase === "processing" && <p className="text-sm text-muted-foreground animate-pulse">Removing background…</p>}
              {phase === "done" && resultUrl && (
                <img src={resultUrl} alt="result" className="w-full h-full object-contain" />
              )}
            </div>
          </div>
        </div>
      )}

      {(phase === "done" || phase === "error") && (
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          {phase === "done" && resultUrl && (
            <GradientButton asChild variant="cta">
              <a href={resultUrl} download="snapcut-result.png" target="_blank" rel="noreferrer">
                <Download size={16} /> Download PNG
              </a>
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
