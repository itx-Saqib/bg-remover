import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Mail, Send, User, MessageSquare, Loader2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GradientButton } from "@/components/brand/GradientButton";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact — SnapCut AI" }] }),
  component: ContactPage,
});

const inputClass =
  "text-base md:text-sm rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none w-full placeholder:text-muted-foreground transition-all duration-200 focus:border-primary/60 focus:bg-white/[0.07] focus:ring-2 focus:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50";

function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(import.meta.env.VITE_FORMSPREE_URL || "https://formspree.io/f/mjgzyqve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("Message sent! We'll get back to you shortly.");
        setFormData({ name: "", email: "", message: "" });
      } else {
        toast.error("Failed to send message. Please try again.");
      }
    } catch {
      toast.error("An error occurred. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Navbar />
      <main className="flex-1 px-4 py-16 sm:px-6 lg:px-8 bg-gradient-to-b from-background via-background to-secondary/20">
        <div className="mx-auto max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10"
          >
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">Support</p>
            <h1 className="text-4xl font-display font-bold tracking-tight text-gradient-brand sm:text-5xl">
              Get in Touch
            </h1>
            <p className="mt-4 text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Questions about SnapCut AI, billing, or your account? Send us a message and our team will respond as soon as possible.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative rounded-3xl border border-white/10 bg-card/50 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-primary/5"
          >
            <div className="absolute -inset-px rounded-3xl bg-gradient-brand opacity-[0.08] pointer-events-none" />
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

            <form onSubmit={handleSubmit} className="relative space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Full Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="John Doe"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" />
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="message" className="text-sm font-medium flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  value={formData.message}
                  onChange={handleChange}
                  rows={5}
                  className={cn(inputClass, "min-h-[140px] resize-none")}
                  placeholder="How can we help you?"
                />
              </div>

              <GradientButton
                type="submit"
                variant="brand"
                size="lg"
                disabled={isSubmitting}
                className={cn(
                  "w-full rounded-2xl py-6 text-base",
                  "shadow-[0_12px_40px_-10px_oklch(0.62_0.24_305/0.85)]",
                  "hover:shadow-[0_16px_48px_-8px_oklch(0.7_0.18_240/0.9)]",
                  !isSubmitting && "hover:scale-[1.01]",
                )}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Sending your message…
                  </>
                ) : (
                  <>
                    <Send className="h-5 w-5" />
                    Send Message
                  </>
                )}
              </GradientButton>
            </form>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
