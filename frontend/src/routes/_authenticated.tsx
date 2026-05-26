import { useState, useEffect } from "react";
import { createFileRoute, Outlet, Link, redirect, useNavigate, useLocation } from "@tanstack/react-router";
import { LayoutDashboard, Upload, History, CreditCard, Settings, LogOut, Coins, Menu, X, ShieldCheck } from "lucide-react";
import { useAuth, getSessionUser } from "@/hooks/use-auth";
import { Logo } from "@/components/brand/Logo";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ location }) => {
    const user = await getSessionUser();
    if (!user) {
      throw redirect({ to: "/login", search: { redirect: location.pathname } });
    }
  },
  component: AuthLayout,
});

function AuthLayout() {
  const { user, signOut: runSignOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const signOut = async () => {
    await runSignOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  };

  // Base navigation links
  const baseNav = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/workspace", label: "Workspace", icon: Upload },
    { to: "/history", label: "History", icon: History },
    { to: "/billing", label: "Billing", icon: CreditCard },
    { to: "/credits", label: "Credits", icon: Coins },
    { to: "/settings", label: "Settings", icon: Settings },
  ];

  // Dynamic links list - append Admin Panel link if user is administrator
  const navLinks = [...baseNav];
  if (user?.role === "admin") {
    navLinks.push({ to: "/admin/payments", label: "Admin Panel", icon: ShieldCheck });
  }

  const SidebarContent = () => (
    <>
      <div className="px-5 py-5 flex items-center justify-between">
        <Logo />
        <button className="lg:hidden text-muted-foreground p-1" onClick={() => setMobileMenuOpen(false)}>
          <X size={20} />
        </button>
      </div>
      <nav className="px-3 flex-1 space-y-1 overflow-y-auto">
        {navLinks.map((n) => (
          <Link key={n.to} to={n.to}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors"
            activeProps={{ className: "bg-gradient-brand text-white shadow-lg shadow-primary/20" }}>
            <n.icon size={16} /> {n.label}
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-white/5">
        <div className="px-3 py-2 text-xs text-muted-foreground truncate">{user?.email}</div>
        <button onClick={signOut} className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors">
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex w-full overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-white/5 bg-surface/40 backdrop-blur-xl shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-64 flex flex-col border-r border-white/5 bg-background z-50 lg:hidden shadow-2xl"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto overflow-x-hidden">
        {/* Mobile Sticky Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-background/80 backdrop-blur-lg px-4 h-14 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="p-1 -ml-1 text-muted-foreground hover:text-foreground transition-colors">
              <Menu size={20} />
            </button>
            <Logo size={24} />
          </div>
          <button onClick={signOut} className="text-sm text-muted-foreground hover:text-foreground transition-colors p-1 -mr-1">
            <LogOut size={18} />
          </button>
        </header>
        
        <main className="flex-1 p-4 sm:p-6 lg:p-10 w-full max-w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
