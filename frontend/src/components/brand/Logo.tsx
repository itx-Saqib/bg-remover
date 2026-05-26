import { Link } from "@tanstack/react-router";
import logo from "@/assets/logo.png";

export function Logo({ size = 36, withWordmark = true }: { size?: number; withWordmark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 group" aria-label="SnapCut AI home">
      <img
        src={logo}
        alt="SnapCut AI"
        width={size}
        height={size}
        className="drop-shadow-[0_0_12px_oklch(0.7_0.18_240/0.45)] transition-transform group-hover:scale-105"
      />
      {withWordmark && (
        <span className="text-lg font-display font-semibold tracking-tight text-gradient-brand">
          SnapCut AI
        </span>
      )}
    </Link>
  );
}
