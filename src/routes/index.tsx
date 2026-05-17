import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Zap, ShieldCheck, Image as ImageIcon, Wand2, Download } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GradientButton } from "@/components/brand/GradientButton";
import { BeforeAfter } from "@/components/marketing/BeforeAfter";
import demoBefore from "@/assets/demo-before.jpg";
import demoAfter from "@/assets/demo-after.png";

export const Route = createFileRoute("/")({
  component: Landing,
});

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

function Landing() {
  return (
    <PageShell>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-glow opacity-60 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-20 pb-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-muted-foreground">
              <Sparkles size={14} className="text-accent" />
              Powered by next-gen AI · Free 5 removals daily
            </div>
            <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05]">
              Remove backgrounds
              <span className="block text-gradient-brand">in one click.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              SnapCut AI turns any photo into a clean, transparent PNG in seconds. Built for sellers, designers, marketers, and creators who don't have time to mask hair by hand.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <GradientButton asChild size="lg" variant="brand">
                <Link to="/register">Start for free</Link>
              </GradientButton>
              <GradientButton asChild size="lg" variant="outline">
                <Link to="/pricing">See pricing</Link>
              </GradientButton>
            </div>
            <div className="mt-6 flex items-center gap-6 text-xs text-muted-foreground">
              <span>✓ No credit card</span>
              <span>✓ Up to 5000×5000</span>
              <span>✓ Auto-delete in 24h</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-8 bg-gradient-glow blur-3xl opacity-70" aria-hidden />
            <div className="relative">
              <BeforeAfter before={demoBefore} after={demoAfter} alt="Demo: woman on neon street vs. transparent cutout" />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-accent font-semibold">Why SnapCut</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-display font-bold">A studio-grade cutout, on every upload.</h2>
        </div>
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="glass rounded-2xl p-6 hover:translate-y-[-2px] transition-transform">
              <div className="w-11 h-11 rounded-xl bg-gradient-brand grid place-items-center glow-ring">
                <f.icon size={20} className="text-white" />
              </div>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-accent font-semibold">Pricing</p>
          <h2 className="mt-3 text-4xl sm:text-5xl font-display font-bold">Start free. Scale when you need to.</h2>
        </div>
        <div className="mt-12 grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="glass rounded-3xl p-8">
            <h3 className="text-2xl font-display font-semibold">Free</h3>
            <p className="text-muted-foreground mt-1 text-sm">For casual creators</p>
            <p className="mt-6 text-5xl font-display font-bold">₹0</p>
            <ul className="mt-6 space-y-2.5 text-sm text-muted-foreground">
              <li>✓ 5 removals per day</li>
              <li>✓ Standard quality output</li>
              <li>✓ PNG, JPG, WEBP up to 10 MB</li>
            </ul>
            <GradientButton asChild variant="ghost" className="mt-8 w-full">
              <Link to="/register">Get started free</Link>
            </GradientButton>
          </div>
          <div className="relative rounded-3xl p-[1px] bg-gradient-brand">
            <div className="rounded-3xl bg-background p-8">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-display font-semibold">Pro</h3>
                <span className="text-[10px] uppercase tracking-widest bg-gradient-brand text-white px-2 py-1 rounded-full">Popular</span>
              </div>
              <p className="text-muted-foreground mt-1 text-sm">For commercial work</p>
              <p className="mt-6 text-5xl font-display font-bold">₹499<span className="text-base text-muted-foreground font-normal">/mo</span></p>
              <ul className="mt-6 space-y-2.5 text-sm text-muted-foreground">
                <li>✓ Unlimited removals</li>
                <li>✓ HD exports</li>
                <li>✓ Priority processing</li>
                <li>✓ Email support</li>
              </ul>
              <GradientButton asChild variant="brand" className="mt-8 w-full">
                <Link to="/register">Start Pro trial</Link>
              </GradientButton>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-20">
        <h2 className="text-center text-4xl font-display font-bold">Questions, answered.</h2>
        <div className="mt-12 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="glass rounded-2xl p-5 group">
              <summary className="cursor-pointer font-semibold flex items-center justify-between">
                {f.q}
                <span className="text-accent group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-24">
        <div className="relative overflow-hidden rounded-3xl glass p-12 text-center">
          <div className="absolute inset-0 bg-gradient-glow opacity-60" aria-hidden />
          <div className="relative">
            <h2 className="text-4xl sm:text-5xl font-display font-bold">Cut the background. Keep the magic.</h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Join thousands of creators using SnapCut AI to ship clean visuals, faster.
            </p>
            <GradientButton asChild size="lg" variant="cta" className="mt-8">
              <Link to="/register">Try SnapCut free</Link>
            </GradientButton>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
