import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy — SnapCut AI" }] }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  const sections = [
    {
      title: "1. Introduction",
      content: (
        <p>
          Welcome to SnapCut AI. We value your privacy and are committed to protecting your personal data. 
          SnapCut AI collects user data for specific purposes including authentication, image processing, 
          and managing our credits system. This Privacy Policy explains how we collect, use, and safeguard 
          your information.
        </p>
      ),
    },
    {
      title: "2. Data We Collect",
      content: (
        <ul className="list-disc pl-5 space-y-2 text-muted-foreground mt-2">
          <li><strong>Personal Information:</strong> Email and Name (when provided during registration).</li>
          <li><strong>Uploaded Images:</strong> The images you upload for background removal.</li>
          <li><strong>Payment Data:</strong> Payment transaction IDs (Note: we do not store full payment details).</li>
          <li><strong>Usage Data:</strong> Your usage history including processed images and credits used.</li>
        </ul>
      ),
    },
    {
      title: "3. How We Use Data",
      content: (
        <ul className="list-disc pl-5 space-y-2 text-muted-foreground mt-2">
          <li><strong>Core Services:</strong> Performing background removal processing on your uploaded images.</li>
          <li><strong>Account Management:</strong> Managing your user account, authentication, and security.</li>
          <li><strong>Subscription & Billing:</strong> Managing your subscription plan and tracking available credits.</li>
        </ul>
      ),
    },
    {
      title: "4. Data Storage",
      content: (
        <ul className="list-disc pl-5 space-y-2 text-muted-foreground mt-2">
          <li><strong>Database:</strong> We securely store user metadata in our MongoDB database.</li>
          <li><strong>Images:</strong> Uploaded images are temporarily stored and managed via Cloudinary image storage.</li>
          <li><strong>Authentication:</strong> We use secure authentication practices including JWT (JSON Web Tokens).</li>
        </ul>
      ),
    },
    {
      title: "5. Payments",
      content: (
        <p>
          We use <strong>JazzCash</strong> as our payment provider. SnapCut AI does <strong>not</strong> store any credit card or 
          sensitive financial data on our servers. We only store transaction IDs to verify your purchases and update your account balance.
        </p>
      ),
    },
    {
      title: "6. Data Protection",
      content: (
        <ul className="list-disc pl-5 space-y-2 text-muted-foreground mt-2">
          <li>Encrypted authentication mechanisms to protect user access.</li>
          <li>Secure API routes requiring proper authorization tokens.</li>
          <li>A protected admin panel with strict access controls.</li>
        </ul>
      ),
    },
    {
      title: "7. User Rights",
      content: (
        <p>
          You have the right to control your personal data. You can delete your account at any time through 
          your account settings. You may also contact us to request full data removal from our systems.
        </p>
      ),
    },
    {
      title: "8. Contact Information",
      content: (
        <p>
          If you have any questions or concerns about this Privacy Policy or our data practices, please reach out to us 
          via our <Link to="/contact" className="text-brand-primary hover:underline">Contact Form</Link>.
        </p>
      ),
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 px-4 py-16 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-secondary/20">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-12 text-center"
          >
            <h1 className="text-4xl font-display font-bold tracking-tight text-gradient-brand sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-4 text-muted-foreground">
              Last updated: May 22, 2026
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-8"
          >
            {sections.map((section, idx) => (
              <motion.section
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="rounded-xl border border-white/5 bg-card/50 p-6 backdrop-blur-sm"
              >
                <h2 className="text-xl font-semibold text-foreground mb-3">{section.title}</h2>
                <div className="text-muted-foreground leading-relaxed">
                  {section.content}
                </div>
              </motion.section>
            ))}
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
