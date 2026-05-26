import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { Check, Zap, Star } from "lucide-react";
import { GradientButton } from "@/components/brand/GradientButton";
import { VP, fadeUp, staggerContainer, cardItem } from "@/lib/animations";

const freePlan = {
  name: "Free", price: "$0", period: "",
  description: "Perfect for casual creators and individuals",
  cta: "Get Started Free", ctaVariant: "ghost" as const,
  features: [
    "10 background removal credits",
    "Standard quality output",
    "PNG, JPG, WEBP up to 10 MB",
    "Max resolution 5000×5000",
    "Auto-delete images after 24h",
    "Email support",
  ],
  popular: false,
};

const proPlan = {
  name: "Pro", price: "$5", period: "/mo",
  description: "For commercial work, power users & teams",
  cta: "Upgrade to Pro", ctaVariant: "brand" as const,
  features: [
    "10 premium credits monthly",
    "HD & full-resolution exports",
    "Priority AI processing",
    "Batch processing (coming soon)",
    "API access",
    "Priority email support",
  ],
  popular: true,
};

function PlanCard({ plan }: { plan: typeof freePlan | typeof proPlan }) {
  return (
    <motion.div variants={cardItem}
      whileHover={{ y: -8, transition: { duration: 0.25 } }}
      className="relative flex flex-col">

      {plan.popular && (
        <div className="absolute -top-4 inset-x-0 flex justify-center z-10">
          <motion.span
            animate={{ boxShadow: ["0 4px 20px oklch(0.7 0.18 240 / 0.4)", "0 4px 32px oklch(0.7 0.18 240 / 0.7)", "0 4px 20px oklch(0.7 0.18 240 / 0.4)"] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-brand px-4 py-1 text-xs font-semibold text-white">
            <Star size={10} fill="currentColor" /> Most Popular
          </motion.span>
        </div>
      )}

      {/* Pro: animated gradient border */}
      {plan.popular ? (
        <motion.div
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="relative rounded-3xl p-px bg-gradient-brand flex-1 flex flex-col"
          style={{ boxShadow: "0 0 60px oklch(0.7 0.18 240 / 0.3)" }}>
          <div className="rounded-[calc(1.5rem-1px)] flex-1 flex flex-col p-8 bg-background">
            <PlanContent plan={plan} />
          </div>
        </motion.div>
      ) : (
        <div className="relative rounded-3xl border border-white/10 flex-1 flex flex-col p-8 glass">
          <PlanContent plan={plan} />
        </div>
      )}
    </motion.div>
  );
}

function PlanContent({ plan }: { plan: typeof freePlan | typeof proPlan }) {
  return (
    <>
      <div>
        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            plan.popular ? "bg-primary/15 text-primary" : "bg-white/8 text-muted-foreground"}`}>
            {plan.popular && <Zap size={10} fill="currentColor" />}
            {plan.name}
          </span>
        </div>
        <div className="mt-5 flex items-end gap-1">
          <span className="text-5xl font-display font-bold tracking-tight">{plan.price}</span>
          {plan.period && <span className="mb-1.5 text-base text-muted-foreground">{plan.period}</span>}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
      </div>
      <div className="my-6 h-px bg-white/8" />
      <ul className="flex-1 space-y-3.5">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3">
            <span className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full grid place-items-center ${
              plan.popular ? "bg-primary/15 text-primary" : "bg-white/8 text-muted-foreground"}`}>
              <Check size={11} strokeWidth={2.5} />
            </span>
            <span className="text-sm text-muted-foreground leading-relaxed">{f}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <GradientButton asChild variant={plan.ctaVariant} className="w-full">
          <Link to="/register">{plan.cta}</Link>
        </GradientButton>
      </div>
    </>
  );
}

export function PricingSection() {
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
      <motion.div
        variants={fadeUp} initial="hidden" whileInView="visible" viewport={VP}
        className="text-center max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-widest text-accent font-semibold">Pricing</p>
        <h2 className="mt-3 text-4xl sm:text-5xl font-display font-bold">
          Start free.{" "}
          <span className="text-gradient-brand">Scale when you need to.</span>
        </h2>
        <p className="mt-4 text-muted-foreground text-base leading-relaxed max-w-xl mx-auto">
          No hidden fees. No credit card required to start. Upgrade or cancel anytime.
        </p>
      </motion.div>

      <motion.div
        variants={staggerContainer} initial="hidden" whileInView="visible" viewport={VP}
        className="mt-16 grid md:grid-cols-2 gap-8 max-w-3xl mx-auto items-stretch">
        <PlanCard plan={freePlan} />
        <PlanCard plan={proPlan} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VP}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="mt-12 flex flex-wrap justify-center gap-6 text-xs text-muted-foreground">
        {["✓ Cancel anytime", "✓ No credit card to start", "✓ HTTPS end-to-end", "✓ Images auto-deleted in 24h"].map((t) => (
          <span key={t}>{t}</span>
        ))}
      </motion.div>
    </section>
  );
}
