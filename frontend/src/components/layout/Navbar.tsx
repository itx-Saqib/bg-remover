import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { GradientButton } from "@/components/brand/GradientButton";
import { useAuth } from "@/hooks/use-auth";

const links = [
  { href: "/", label: "Home" },
  { href: "/workspace", label: "Workspace" },
  { href: "/billing", label: "Billing" },
  { href: "/history", label: "History" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy Policy" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />

        <nav className="hidden md:flex items-center gap-7">
          {links.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {loading ? null : user ? (
            <GradientButton asChild size="sm" variant="brand">
              <Link to="/dashboard">Dashboard</Link>
            </GradientButton>
          ) : (
            <>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Sign in
              </Link>
              <GradientButton asChild size="sm" variant="brand">
                <Link to="/register">Get started</Link>
              </GradientButton>
            </>
          )}
        </div>

        <button
          className="md:hidden p-2 rounded-md text-foreground hover:bg-white/5"
          onClick={() => setOpen((s) => !s)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/5 bg-background/95 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-4 py-4 flex flex-col gap-3">
            {links.map((l) => (
              <Link
                key={l.href}
                to={l.href}
                onClick={() => setOpen(false)}
                className="text-sm text-muted-foreground hover:text-foreground py-2"
              >
                {l.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-2 border-t border-white/5">
              {user ? (
                <GradientButton asChild variant="brand" size="sm">
                  <Link to="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>
                </GradientButton>
              ) : (
                <>
                  <GradientButton asChild variant="ghost" size="sm">
                    <Link to="/login" onClick={() => setOpen(false)}>Sign in</Link>
                  </GradientButton>
                  <GradientButton asChild variant="brand" size="sm">
                    <Link to="/register" onClick={() => setOpen(false)}>Get started</Link>
                  </GradientButton>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
