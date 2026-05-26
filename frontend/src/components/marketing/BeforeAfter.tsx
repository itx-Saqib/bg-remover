import { useRef, useState, useCallback, useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

const PAUSE_AFTER_DRAG_MS = 3500;  // resume auto-play this many ms after last drag
const CYCLE_DURATION_S   = 3.8;   // seconds per half-cycle (before→after or after→before)
const IDLE_START         = 55;    // initial slider position (%)

/**
 * BeforeAfter — auto-animating image comparison slider.
 * Smoothly oscillates between "before" (left) and "after" (right).
 * Manual drag pauses the animation then resumes automatically.
 */
export function BeforeAfter({
  before,
  after,
  alt,
}: {
  before: string;
  after: string;
  alt: string;
}) {
  const containerRef  = useRef<HTMLDivElement>(null);
  const dragging      = useRef(false);
  const resumeTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animRef       = useRef<ReturnType<typeof animate> | null>(null);

  // Framer motion value drives the clip position (0–100)
  const pos = useMotionValue(IDLE_START);
  const [displayPos, setDisplayPos] = useState(IDLE_START);
  // Mirror to state so React re-renders clip path correctly
  useEffect(() => pos.on("change", (v) => setDisplayPos(v)), [pos]);

  /* ---- Auto-animation loop ---- */
  const startAutoPlay = useCallback(() => {
    if (animRef.current) animRef.current.stop();

    // Oscillate: current → 8 → 92 → 8 → … (infinite ping-pong via keyframes)
    animRef.current = animate(pos, [pos.get(), 8, 92, 8, 92], {
      duration: CYCLE_DURATION_S * 4,
      ease: "easeInOut",
      repeat: Infinity,
      repeatType: "loop",
    });
  }, [pos]);

  const stopAutoPlay = useCallback(() => {
    if (animRef.current) { animRef.current.stop(); animRef.current = null; }
  }, []);

  // Start on mount
  useEffect(() => {
    const t = setTimeout(startAutoPlay, 800); // brief delay so image loads first
    return () => {
      clearTimeout(t);
      stopAutoPlay();
    };
  }, [startAutoPlay, stopAutoPlay]);

  /* ---- Pointer move handler ---- */
  const moveFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    pos.set(Math.max(0, Math.min(100, p)));
  }, [pos]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    stopAutoPlay();
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    moveFromClientX(e.clientX);
  }, [stopAutoPlay, moveFromClientX]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (dragging.current) moveFromClientX(e.clientX);
  }, [moveFromClientX]);

  const onPointerUp = useCallback(() => {
    dragging.current = false;
    // Resume after a pause
    resumeTimer.current = setTimeout(startAutoPlay, PAUSE_AFTER_DRAG_MS);
  }, [startAutoPlay]);

  // Cleanup timer
  useEffect(() => () => { if (resumeTimer.current) clearTimeout(resumeTimer.current); }, []);

  /* ---- Derived transforms ---- */
  // The "before" image is clipped to the left portion (0 → displayPos%)
  // We stretch it to fill full width inside the clip box:
  const beforeImgWidthPct = displayPos > 0 ? (100 / displayPos) * 100 : 100;

  // Glow opacity on the handle — subtle pulse when auto-playing
  const glowOpacity = useTransform(pos, [8, 50, 92], [0.9, 0.5, 0.9]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={alt}
      className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden glass select-none cursor-ew-resize"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Checkerboard transparency background */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "conic-gradient(oklch(0.3 0.04 260) 0% 25%, oklch(0.22 0.045 262) 0% 50%, oklch(0.3 0.04 260) 0% 75%, oklch(0.22 0.045 262) 0% 100%)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* After image (full width, behind) */}
      <img
        src={after}
        alt={`${alt} — background removed`}
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />

      {/* Before image clipped to left portion */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${displayPos}%` }}
      >
        <img
          src={before}
          alt={`${alt} — original`}
          className="absolute inset-0 h-full object-cover"
          style={{ width: `${beforeImgWidthPct}%`, maxWidth: "none" }}
          draggable={false}
        />
      </div>

      {/* Divider line */}
      <div
        className="absolute top-0 bottom-0 w-px bg-white/60 pointer-events-none"
        style={{ left: `${displayPos}%` }}
      />

      {/* Handle knob */}
      <motion.div
        className="absolute top-1/2 pointer-events-none"
        style={{ left: `${displayPos}%`, translateX: "-50%", translateY: "-50%" }}
      >
        {/* Outer glow ring */}
        <motion.div
          className="absolute inset-0 rounded-full bg-primary/30 blur-md scale-150"
          style={{ opacity: glowOpacity }}
        />
        {/* Knob */}
        <div className="relative w-10 h-10 rounded-full bg-gradient-brand grid place-items-center glow-ring shadow-[0_0_24px_oklch(0.7_0.18_240/0.6)]">
          {/* Arrow icons */}
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M5.5 9H12.5M5.5 9L7.5 7M5.5 9L7.5 11" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12.5 9L10.5 7M12.5 9L10.5 11" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </motion.div>

      {/* Before label */}
      <div className="absolute top-3 left-3 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur text-white/80 font-semibold pointer-events-none">
        Before
      </div>
      {/* After label */}
      <div className="absolute top-3 right-3 text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg bg-gradient-brand text-white font-semibold pointer-events-none">
        After
      </div>

      {/* Auto-play indicator dot */}
      <motion.div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur px-3 py-1 pointer-events-none"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
      >
        <motion.span
          className="w-1.5 h-1.5 rounded-full bg-accent"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ repeat: Infinity, duration: 1.4 }}
        />
        <span className="text-[9px] text-white/60 uppercase tracking-wider">Live demo</span>
      </motion.div>
    </div>
  );
}
