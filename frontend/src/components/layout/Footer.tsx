import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { staggerContainer, cardItem, fadeUp, VP } from "@/lib/animations";
import { useAuth } from "@/hooks/use-auth";

const publicSections = [
  {
    title: "Product",
    links: [
      { href: "/", label: "Home" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
] as const;

const appLinks = (isAuthed: boolean) =>
  isAuthed
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/workspace", label: "Workspace" },
        { href: "/history", label: "History" },
        { href: "/billing", label: "Billing" },
      ]
    : [
        { href: "/login", label: "Sign in" },
        { href: "/register", label: "Create account" },
      ];

export function Footer() {
  const { user } = useAuth();
  const authed = !!user;

  return (
    <footer className="border-t border-white/5 mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={VP}
          className="grid grid-cols-2 md:grid-cols-4 gap-10"
        >
          <motion.div variants={cardItem} className="col-span-2 md:col-span-1">
            <Logo />
            <p className="mt-4 text-sm text-muted-foreground max-w-xs leading-relaxed">
              AI-powered background removal. Instant, professional, transparent.
            </p>
          </motion.div>

          <motion.div variants={cardItem}>
            <h4 className="text-sm font-semibold text-foreground mb-4">
              {authed ? "App" : "Get started"}
            </h4>
            <ul className="space-y-2.5">
              {appLinks(authed).map((l) => (
                <li key={l.href}>
                  <Link
                    to={l.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {publicSections.map((s) => (
            <motion.div key={s.title} variants={cardItem}>
              <h4 className="text-sm font-semibold text-foreground mb-4">{s.title}</h4>
              <ul className="space-y-2.5">
                {s.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      to={l.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VP}
          className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} SnapCut AI. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">Secure AI processing · Built for creators</p>
        </motion.div>
      </div>
    </footer>
  );
}
