import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

type Variant = "brand" | "cta" | "ghost" | "outline";
type Size = "sm" | "md" | "lg";

export interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  asChild?: boolean;
}

const variants: Record<Variant, string> = {
  brand:
    "bg-gradient-brand text-white shadow-[0_8px_30px_-8px_oklch(0.7_0.18_240/0.7)] hover:shadow-[0_12px_40px_-8px_oklch(0.62_0.24_305/0.8)]",
  cta:
    "bg-gradient-cta text-white shadow-[0_8px_30px_-8px_oklch(0.83_0.14_215/0.7)] hover:shadow-[0_12px_40px_-8px_oklch(0.62_0.24_305/0.8)]",
  ghost: "bg-white/5 text-foreground hover:bg-white/10 border border-white/10",
  outline:
    "border border-white/15 bg-transparent text-foreground hover:bg-white/5 hover:border-white/25",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-base",
};

export const GradientButton = forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, variant = "brand", size = "md", asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);
GradientButton.displayName = "GradientButton";
