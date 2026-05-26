import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, Zap, ShieldCheck, Image as ImageIcon, Wand2, Download, ArrowRight } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GradientButton } from "@/components/brand/GradientButton";
import { BeforeAfter } from "@/components/marketing/BeforeAfter";
import { PricingSection } from "@/components/marketing/PricingSection";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.png";
import {
  VP, fadeUp, scaleIn, blurReveal,
  staggerContainer, staggerContainerSlow, cardItem,
  heroBadge, heroTitle, heroSubtitle, heroButtons, heroImage,
  floatOrb,
} from "@/lib/animations";

export const Route = createFileRoute("/")({ component: Landing });

const features = [
  { icon: Zap, title: "Instant AI removal", body: "State-of-the-art models cut your subject in under 5 seconds." },
  { icon: Wand2, title: "Pixel-perfect edges", body: "Hair, fur, jewelry — handled with subpixel precision." },
  { icon: ImageIcon, title: "Up to 5000×5000", body: "Bring your full-resolution product shots — we keep the quality." },
  { icon: ShieldCheck, title: "Private by default", body: "Images auto-delete after 24 hours. HTTPS end-to-end." },
  { icon: Download, title: "Transparent PNG", body: "Drop your subject onto any background. No manual cleanup." },
  { icon: Sparkles, title: "Built for scale", body: "Single image or a thousand — same one-click experience." },
];

const faqs = [
  { q: "How does the free plan work?", a: "Every signup gets 5 free removals per day. No credit card needed to start." },
  { q: "What formats are supported?", a: "PNG, JPG, JPEG and WEBP up to 10MB and 5000×5000 pixels." },
  { q: "Do you store my images?", a: "No. Originals and results are auto-deleted after 24 hours. We never train models on your photos." },
  { q: "Can I cancel anytime?", a: "Yes — the Pro plan is monthly and you can cancel from your billing dashboard." },
];

const testimonials = [
  { name: "Ayesha R.", role: "E-commerce founder", avatar: "AR", quote: "SnapCut AI cut my product-photo editing time from hours to seconds. The edge quality is unreal." },
  { name: "Marcus T.", role: "Freelance designer", avatar: "MT", quote: "I've tried every BG remover out there. Nothing handles fine hair the way SnapCut does." },
  { name: "Sofia L.", role: "Social media manager", avatar: "SL", quote: "My whole team switched. We ship content 3× faster and clients never notice the difference." },
];

function Landing() {
  return (
    <PageShell>

      {/* ═══════════════════════════════ HERO ═══════════════════════════════ */}
      <section className="relative overflow-hidden pt-20 pb-24 lg:pt-32 lg:pb-32 flex items-center min-h-[90vh]">
        {/* Animated background effects */}
        <motion.div {...floatOrb(0, 30)}
          className="pointer-events-none absolute -top-20 -left-20 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px]" />
        <motion.div {...floatOrb(2, 24)}
          className="pointer-events-none absolute top-1/4 right-0 w-[500px] h-[500px] rounded-full bg-secondary/10 blur-[120px]" />
        <motion.div {...floatOrb(4, 18)}
          className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-accent/8 blur-[140px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          {/* Left Column (Text & CTA) */}
          <div className="flex flex-col items-start text-left">
            <motion.div variants={heroBadge} initial="hidden" animate="visible"
              className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-muted-foreground mb-6 shadow-sm border border-white/5 backdrop-blur-md">
              <Sparkles size={14} className="text-accent" />
              <span className="font-medium text-white/90">Powered by next-gen AI</span>
              <span className="mx-2 h-3 w-px bg-white/20" />
              <span className="text-white/60">Free 5 removals daily</span>
            </motion.div>

            <motion.h1 variants={heroTitle} initial="hidden" animate="visible"
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05]">
              Remove backgrounds{" "}
              <span className="block text-gradient-brand mt-1">in one click.</span>
            </motion.h1>

            <motion.p variants={heroSubtitle} initial="hidden" animate="visible"
              className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-xl font-light leading-relaxed">
              SnapCut AI turns any photo into a clean, transparent PNG in seconds.
              Built for sellers, designers, marketers, and creators who don&apos;t have time to mask hair by hand.
            </motion.p>

            <motion.div variants={heroButtons} initial="hidden" animate="visible"
              className="mt-8 flex flex-wrap items-center gap-4">
              <GradientButton asChild size="lg" variant="brand" className="h-14 px-8 text-base shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300">
                <Link to="/register">Start for free <ArrowRight size={18} className="ml-2" /></Link>
              </GradientButton>
              <GradientButton asChild size="lg" variant="outline" className="h-14 px-8 text-base bg-white/5 hover:bg-white/10 border-white/10 transition-all duration-300">
                <a href="/#pricing">See pricing</a>
              </GradientButton>
            </motion.div>

            <motion.div variants={heroButtons} initial="hidden" animate="visible"
              className="mt-8 flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
              <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-accent"/> No credit card</span>
              <span className="flex items-center gap-2"><ImageIcon size={14} className="text-primary"/> Up to 5000×5000</span>
              <span className="flex items-center gap-2"><Zap size={14} className="text-accent"/> Auto-delete in 24h</span>
            </motion.div>
          </div>

          {/* Right Column (Image/Demo) */}
          <motion.div variants={heroImage} initial="hidden" animate="visible" className="relative lg:ml-auto w-full max-w-lg lg:max-w-none mx-auto">
            {/* Subtle glowing shadow behind the card */}
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-primary/30 via-accent/20 to-secondary/30 blur-2xl opacity-50 transition-opacity duration-700" />
            
            <div className="relative w-full rounded-2xl glass p-2 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/10 backdrop-blur-md">
              <motion.div
                className="relative w-full overflow-hidden rounded-xl bg-black/40 ring-1 ring-white/5"
                animate={{ y: [-3, 3, -3] }}
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}>
                <BeforeAfter before={demoBefore} after={demoAfter} alt="Product demo cutout" />
              </motion.div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ═══════════════════════════════ FEATURES ═══════════════════════════ */}
      <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6 py-24">
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={VP}
          className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-accent font-semibold">Why SnapCut</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-display font-bold">
            A studio-grade cutout, on every upload.
          </h2>
        </motion.div>

        <motion.div
          variants={staggerContainer} initial="hidden" whileInView="visible" viewport={VP}
          className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <motion.div key={f.title} variants={cardItem}
              whileHover={{ y: -6, boxShadow: "0 20px 60px -12px oklch(0.7 0.18 240 / 0.25)", transition: { duration: 0.2 } }}
              className="glass rounded-2xl p-6 cursor-default">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 6 }} transition={{ type: "spring", stiffness: 300, damping: 18 }}
                className="w-11 h-11 rounded-xl bg-gradient-brand grid place-items-center glow-ring">
                <f.icon size={20} className="text-white" />
              </motion.div>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>


      {/* ═══════════════════════════════ PRICING ════════════════════════════ */}
      <PricingSection />

      {/* ═══════════════════════════════ TESTIMONIALS ═══════════════════════ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-24">
        <motion.div variants={blurReveal} initial="hidden" whileInView="visible" viewport={VP}
          className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-accent font-semibold">Testimonials</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-display font-bold">
            Loved by creators worldwide.
          </h2>
        </motion.div>

        <motion.div
          variants={staggerContainerSlow} initial="hidden" whileInView="visible" viewport={VP}
          className="mt-12 grid sm:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <motion.div key={t.name} variants={cardItem}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="glass rounded-2xl p-6 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-brand grid place-items-center text-white text-xs font-bold flex-shrink-0">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
              {/* Stars */}
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-yellow-400 text-sm">★</span>
                ))}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed flex-1">"{t.quote}"</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ═══════════════════════════════ FAQ ════════════════════════════════ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 sm:px-6 py-20">
        <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={VP}
          className="text-center text-4xl font-display font-bold">
          Questions, answered.
        </motion.h2>

        <motion.div
          variants={staggerContainerSlow} initial="hidden" whileInView="visible" viewport={VP}
          className="mt-12 space-y-3">
          {faqs.map((f) => (
            <motion.details key={f.q} variants={cardItem}
              className="glass rounded-2xl p-5 group">
              <summary className="cursor-pointer font-semibold flex items-center justify-between list-none">
                {f.q}
                <span className="text-accent group-open:rotate-45 transition-transform duration-200 ml-4 flex-shrink-0 text-xl leading-none">+</span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
            </motion.details>
          ))}
        </motion.div>
      </section>

      {/* ═══════════════════════════════ CTA ════════════════════════════════ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-24">
        <motion.div
          variants={scaleIn} initial="hidden" whileInView="visible" viewport={VP}
          className="relative overflow-hidden rounded-3xl glass p-12 sm:p-16 text-center">
          {/* Pulsing glow backdrop */}
          <motion.div
            className="pointer-events-none absolute inset-0"
            animate={{ opacity: [0.5, 0.9, 0.5] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            style={{ background: "radial-gradient(ellipse 70% 70% at 50% 50%, oklch(0.7 0.18 240 / 0.2), transparent)" }}
            aria-hidden
          />
          {/* Floating orbs inside CTA */}
          <motion.div {...floatOrb(1, 20)}
            className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-full bg-secondary/20 blur-3xl" />
          <motion.div {...floatOrb(3, 16)}
            className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-accent/15 blur-3xl" />

          <div className="relative">
            <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={VP}
              className="text-4xl sm:text-5xl font-display font-bold">
              Cut the background. <span className="text-gradient-brand">Keep the magic.</span>
            </motion.h2>
            <motion.p variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }}
              className="mt-4 text-muted-foreground max-w-xl mx-auto"
              transition={{ delay: 0.1 }}>
              Join thousands of creators using SnapCut AI to ship clean visuals, faster.
            </motion.p>
            <motion.div
              variants={heroButtons} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }}
              className="mt-8 flex flex-wrap justify-center gap-3">
              <GradientButton asChild size="lg" variant="cta">
                <Link to="/register">Try SnapCut free <ArrowRight size={16} /></Link>
              </GradientButton>
              <GradientButton asChild size="lg" variant="outline">
                <a href="/#pricing">View pricing</a>
              </GradientButton>
            </motion.div>
          </div>
        </motion.div>
      </section>

    </PageShell>
  );
}
