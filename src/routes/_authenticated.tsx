import { createFileRoute, Outlet, Link, redirect, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Upload, History, CreditCard, Settings, LogOut, Coins } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Logo } from "@/components/brand/Logo";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      throw redirect({ to: "/login", search: { redirect: location.pathname } });
    }
  },
  component: AuthLayout,
});

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/workspace", label: "Workspace", icon: Upload },
  { to: "/history", label: "History", icon: History },
  { to: "/billing", label: "Billing", icon: CreditCard },
  { to: "/credits", label: "Credits", icon: Coins },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

function AuthLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  };
  return (
    <div className="min-h-screen flex">
      <aside className="hidden lg:flex w-64 flex-col border-r border-white/5 bg-surface/40 backdrop-blur-xl">
        <div className="px-5 py-5"><Logo /></div>
        <nav className="px-3 flex-1 space-y-1">
          {nav.map((n) => (
            <Link key={n.to} to={n.to}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground"
              activeProps={{ className: "bg-gradient-brand text-white" }}>
              <n.icon size={16} /> {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-white/5">
          <div className="px-3 py-2 text-xs text-muted-foreground truncate">{user?.email}</div>
          <button onClick={signOut} className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden flex items-center justify-between border-b border-white/5 px-4 h-14">
          <Logo size={28} />
          <button onClick={signOut} className="text-sm text-muted-foreground"><LogOut size={16} /></button>
        </header>
        <main className="flex-1 p-6 lg:p-10"><Outlet /></main>
      </div>
    </div>
  );
}
