import { useRef, useState, useCallback } from "react";

/** Lightweight before/after slider — no external dep. */
export function BeforeAfter({
  before,
  after,
  alt,
}: {
  before: string;
  after: string;
  alt: string;
}) {
  const [pos, setPos] = useState(55);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const move = useCallback((clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  }, []);

  return (
    <div
      ref={ref}
      className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden glass select-none cursor-ew-resize"
      onPointerDown={(e) => {
        dragging.current = true;
        (e.target as Element).setPointerCapture?.(e.pointerId);
        move(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && move(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
    >
      {/* Checkerboard for transparency feel */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "conic-gradient(oklch(0.3 0.04 260) 0% 25%, oklch(0.22 0.045 262) 0% 50%, oklch(0.3 0.04 260) 0% 75%, oklch(0.22 0.045 262) 0% 100%)",
          backgroundSize: "24px 24px",
        }}
      />
      <img
        src={after}
        alt={`${alt} — background removed`}
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${pos}%` }}
      >
        <img
          src={before}
          alt={`${alt} — original`}
          className="absolute inset-0 h-full w-[100vw] max-w-none object-cover"
          style={{ width: `${(100 / pos) * 100}%` }}
          draggable={false}
        />
      </div>
      <div
        className="absolute top-0 bottom-0 w-px bg-white/70 pointer-events-none"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 left-1/2 w-10 h-10 rounded-full bg-gradient-brand grid place-items-center glow-ring">
          <span className="text-white text-xs">⇆</span>
        </div>
      </div>
      <div className="absolute top-3 left-3 text-[10px] uppercase tracking-wider px-2 py-1 rounded-md bg-black/60 backdrop-blur text-white/80">
        Before
      </div>
      <div className="absolute top-3 right-3 text-[10px] uppercase tracking-wider px-2 py-1 rounded-md bg-gradient-brand text-white">
        After
      </div>
    </div>
  );
}
