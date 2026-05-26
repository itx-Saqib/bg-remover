import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, ImageIcon, X, AlertCircle, CheckCircle2, Clipboard, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const ACCEPT_ATTR = ACCEPT_TYPES.join(",");

function validateFile(file: File): string | null {
  if (!ACCEPT_TYPES.includes(file.type))
    return "Unsupported format — please use PNG, JPG, JPEG, or WEBP.";
  if (file.size > MAX_BYTES)
    return "File is too large. Maximum allowed size is 10 MB.";
  return null;
}

export interface ImageUploadProps {
  onFile: (file: File) => void;
  processingPhase?: "idle" | "uploading" | "processing" | "done" | "error";
  onReset?: () => void;
  externalError?: string | null;
  className?: string;
}

export function ImageUpload({
  onFile,
  processingPhase = "idle",
  onReset,
  externalError,
  className,
}: ImageUploadProps) {
  const [phase, setPhase] = useState<"idle" | "dragover" | "preview" | "error">("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  useEffect(() => {
    if (externalError) { setErrorMsg(externalError); setPhase("error"); }
  }, [externalError]);

  // Global paste handler
  useEffect(() => {
    const handler = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) { e.preventDefault(); handleFile(file); }
          break;
        }
      }
    };
    window.addEventListener("paste", handler);
    return () => window.removeEventListener("paste", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFile = useCallback((file: File) => {
    const err = validateFile(file);
    if (err) { setErrorMsg(err); setPhase("error"); return; }
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setErrorMsg(null);
    setPhase("preview");
    onFile(file);
  }, [preview, onFile]);

  const handleReset = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null); setErrorMsg(null); setPhase("idle");
    if (inputRef.current) inputRef.current.value = "";
    onReset?.();
  };

  const isProcessing = processingPhase === "uploading" || processingPhase === "processing";
  const isDone = processingPhase === "done";
  const showPreview = phase === "preview" || isProcessing || isDone;
  const isDragOver = phase === "dragover";
  const hasError = phase === "error";

  const progressWidth =
    processingPhase === "uploading" ? "40%" :
    processingPhase === "processing" ? "75%" :
    processingPhase === "done" ? "100%" : "0%";

  return (
    <div className={cn("w-full", className)}>
      <AnimatePresence mode="wait">

        {!showPreview && (
          <motion.div key="dropzone"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            <div
              onDragOver={(e) => { e.preventDefault(); setPhase("dragover"); }}
              onDragLeave={() => { if (phase === "dragover") setPhase("idle"); }}
              onDrop={(e) => { e.preventDefault(); setPhase("idle"); const f = e.dataTransfer.files?.[0]; if (f) handleFile(f); }}
              onClick={() => inputRef.current?.click()}
              role="button" tabIndex={0}
              aria-label="Upload image — click, drop, or paste"
              onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
              className={cn(
                "relative flex flex-col items-center justify-center gap-5",
                "rounded-3xl border-2 border-dashed cursor-pointer select-none",
                "px-8 py-16 text-center transition-all duration-300 outline-none",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                isDragOver ? "border-primary bg-primary/10 scale-[1.01]"
                  : hasError ? "border-destructive/50 bg-destructive/5 hover:border-destructive/70"
                  : "border-white/15 bg-white/[0.02] hover:border-white/30 hover:bg-white/[0.04]",
              )}>

              {/* Drag glow */}
              <AnimatePresence>
                {isDragOver && (
                  <motion.div key="glow"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="pointer-events-none absolute inset-0 rounded-3xl"
                    style={{ background: "radial-gradient(ellipse 70% 60% at 50% 50%, oklch(0.7 0.18 240 / 0.18), transparent)" }} />
                )}
              </AnimatePresence>

              <input ref={inputRef} type="file" accept={ACCEPT_ATTR}
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                className="hidden" aria-hidden="true" />

              {/* Upload icon */}
              <motion.div
                animate={isDragOver ? { scale: 1.15, rotate: 6 } : { scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={cn("w-16 h-16 rounded-2xl grid place-items-center",
                  hasError ? "bg-destructive/20 text-destructive" : "bg-gradient-brand glow-ring")}>
                {hasError ? <AlertCircle size={28} />
                  : isDragOver ? <ImageIcon size={28} className="text-white" />
                  : <Upload size={28} className="text-white" />}
              </motion.div>

              {/* Labels */}
              <div className="space-y-1">
                <p className="text-lg font-semibold">
                  {isDragOver ? <span className="text-gradient-brand">Release to upload</span>
                    : hasError ? <span className="text-destructive">Upload failed</span>
                    : "Drag & Drop Image Here"}
                </p>
                {!isDragOver && (
                  <p className="text-sm text-muted-foreground">
                    or <span className="text-accent font-medium underline underline-offset-2">Click to Upload</span>
                  </p>
                )}
              </div>

              {/* Error */}
              <AnimatePresence>
                {hasError && errorMsg && (
                  <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    className="text-sm text-destructive max-w-xs">
                    {errorMsg}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* Format badges */}
              <div className="flex flex-wrap justify-center gap-2">
                {["PNG", "JPG", "JPEG", "WEBP", "≤ 10 MB"].map((tag) => (
                  <span key={tag}
                    className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Paste hint */}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
                <Clipboard size={11} />
                <span>You can also paste screenshots with Ctrl + V</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Preview card */}
        {showPreview && preview && (
          <motion.div key="preview"
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3 }}
            className="relative rounded-3xl overflow-hidden border border-white/10 bg-white/[0.03]">

            {/* Checkerboard bg + image */}
            <div className="w-full flex items-center justify-center overflow-hidden min-h-[200px]"
              style={{ backgroundImage: "conic-gradient(oklch(0.28 0.04 260) 0% 25%, oklch(0.22 0.045 262) 0% 50%, oklch(0.28 0.04 260) 0% 75%, oklch(0.22 0.045 262) 0% 100%)", backgroundSize: "20px 20px" }}>
              <motion.img src={preview} alt="Selected image preview"
                className="max-h-64 w-auto max-w-full object-contain"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} />
            </div>

            {/* Status footer */}
            <div className="px-5 py-4 flex items-center justify-between gap-3 border-t border-white/8">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {isDone ? <CheckCircle2 size={16} className="text-success" />
                  : isProcessing ? (
                    <motion.div animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                      <RefreshCw size={16} className="text-accent" />
                    </motion.div>
                  ) : <ImageIcon size={16} />}
                <span>
                  {isDone ? "Background removed successfully"
                    : processingPhase === "uploading" ? "Uploading image…"
                    : processingPhase === "processing" ? "AI is removing background…"
                    : "Image ready"}
                </span>
              </div>

              {!isProcessing && (
                <button onClick={handleReset}
                  aria-label="Remove image"
                  className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all bg-white/5 border border-white/10 text-muted-foreground hover:bg-destructive/15 hover:text-destructive hover:border-destructive/30">
                  <X size={12} />
                  {isDone ? "New image" : "Remove"}
                </button>
              )}
            </div>

            {/* Progress bar */}
            {isProcessing && (
              <div className="px-5 pb-5">
                <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                  <motion.div className="h-full rounded-full bg-gradient-brand"
                    initial={{ width: "0%" }} animate={{ width: progressWidth }}
                    transition={{ duration: 0.5, ease: "easeInOut" }} />
                </div>
                <p className="mt-2 text-xs text-muted-foreground text-center animate-pulse">
                  {processingPhase === "uploading" ? "Uploading to cloud…" : "AI is processing your image…"}
                </p>
              </div>
            )}

            {/* Pulse border while processing */}
            {isProcessing && (
              <motion.div
                className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-primary/40"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
