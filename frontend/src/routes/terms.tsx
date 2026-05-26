import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms & Conditions — SnapCut AI" }] }),
  component: TermsPage,
});

const LAST_UPDATED = "May 22, 2026";

const sections = [
  {
    title: "Introduction",
    content: (
      <p>
        SnapCut AI (&quot;we&quot;, &quot;us&quot;, or &quot;the Service&quot;) provides AI-powered background
        removal for images through a web application, workspace, billing system, and credit-based processing.
        These Terms &amp; Conditions govern your access to and use of the Service.
      </p>
    ),
  },
  {
    title: "Acceptance of Terms",
    content: (
      <p>
        By creating an account, uploading content, or making a payment, you agree to these terms. If you do not
        agree, you must not use SnapCut AI. We may update these terms; material changes will be reflected on this
        page with an updated date. Continued use after changes constitutes acceptance.
      </p>
    ),
  },
  {
    title: "User Accounts",
    content: (
      <ul className="list-disc pl-5 space-y-2 mt-2">
        <li>You must provide accurate registration information and maintain account security.</li>
        <li>You are responsible for all activity under your credentials.</li>
        <li>Accounts may not be shared, sold, or transferred without permission.</li>
        <li>We may suspend accounts that violate these terms or pose security risks.</li>
      </ul>
    ),
  },
  {
    title: "Subscription & Billing",
    content: (
      <p>
        Pro subscriptions are offered at <strong>USD $5.00 per month</strong> (or local equivalent via JazzCash).
        Billing is processed through our manual JazzCash verification workflow. Subscription benefits activate only
        after payment approval. Free tier users receive limited monthly credits as described in the product.
      </p>
    ),
  },
  {
    title: "Credits Usage",
    content: (
      <ul className="list-disc pl-5 space-y-2 mt-2">
        <li>Background removal consumes credits according to your plan allocation.</li>
        <li>Pro subscribers receive <strong>10 premium credits monthly</strong> upon verified payment.</li>
        <li>Credits are non-transferable, non-refundable (except per our Refund Policy), and have no cash value.</li>
        <li>Unused credits may expire or reset at the start of each billing period.</li>
      </ul>
    ),
  },
  {
    title: "Payment Verification",
    content: (
      <p>
        Payments require a valid JazzCash transaction ID (TID) and receipt screenshot. Duplicate, edited, or fraudulent
        submissions may be flagged, rejected, or result in permanent account suspension. We do not store full banking
        or card credentials—only verification metadata required to activate your plan.
      </p>
    ),
  },
  {
    title: "Refund Policy",
    content: (
      <p>
        Refund requests are reviewed within 7 days of payment for erroneous or duplicate charges. Approved refunds may
        downgrade your subscription and remove associated credits. Fraudulent payment claims will be denied and may
        lead to account termination.
      </p>
    ),
  },
  {
    title: "Acceptable Usage",
    content: (
      <ul className="list-disc pl-5 space-y-2 mt-2">
        <li>No illegal, abusive, harassing, or infringing content.</li>
        <li>No attempts to bypass credits, authentication, rate limits, or payment verification.</li>
        <li>No automated scraping, reverse engineering, or service overload.</li>
        <li>Commercial use is permitted on eligible plans subject to fair usage.</li>
      </ul>
    ),
  },
  {
    title: "Uploaded Content Policy",
    content: (
      <p>
        You retain ownership of images you upload. You grant SnapCut AI a limited license to process, temporarily
        store, and deliver results solely to operate the Service. You must have rights to all uploaded content.
        Images may be auto-deleted after 24 hours per our retention policy.
      </p>
    ),
  },
  {
    title: "Privacy & Data Usage",
    content: (
      <p>
        Our data practices are described in the{" "}
        <Link to="/privacy" className="text-primary hover:underline">
          Privacy Policy
        </Link>
        . We collect account, usage, and payment verification data necessary to provide the Service. AI processing may
        involve third-party providers under contractual safeguards.
      </p>
    ),
  },
  {
    title: "Intellectual Property",
    content: (
      <p>
        SnapCut AI branding, software, documentation, and website content are our intellectual property. You may not
        copy, modify, or redistribute our materials without written permission. AI-generated outputs are provided for
        your use subject to these terms and applicable law.
      </p>
    ),
  },
  {
    title: "Account Suspension",
    content: (
      <p>
        We may suspend or terminate accounts for violations, fraud, chargebacks, or security incidents. Upon
        termination, access to Pro features and credits ceases without refund except where required by law.
      </p>
    ),
  },
  {
    title: "Limitation of Liability",
    content: (
      <p>
        The Service is provided &quot;as is.&quot; To the maximum extent permitted by law, SnapCut AI is not liable for
        indirect, incidental, or consequential damages. Our total liability shall not exceed amounts paid by you in
        the twelve months preceding a claim.
      </p>
    ),
  },
  {
    title: "Changes to Terms",
    content: (
      <p>
        We may modify these terms to reflect product, legal, or operational changes. The &quot;Last updated&quot; date
        indicates the current version. Significant changes may be communicated via email or in-app notice where
        practicable.
      </p>
    ),
  },
  {
    title: "Contact Information",
    content: (
      <p>
        Questions about these Terms may be submitted through our{" "}
        <Link to="/contact" className="text-primary hover:underline">
          Contact Form
        </Link>
        . For billing disputes, include your transaction ID and registered email address.
      </p>
    ),
  },
];

function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Navbar />
      <main className="flex-1 px-4 py-16 sm:px-6 lg:px-8 bg-gradient-to-b from-background via-background to-secondary/20">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-12 text-center"
          >
            <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-3">Legal</p>
            <h1 className="text-4xl font-display font-bold tracking-tight text-gradient-brand sm:text-5xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-4 text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="space-y-5"
          >
            {sections.map((section, idx) => (
              <motion.section
                key={section.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: idx * 0.03 }}
                className="rounded-2xl border border-white/5 bg-card/40 backdrop-blur-md p-6 sm:p-7 shadow-lg shadow-black/10"
              >
                <h2 className="text-lg font-semibold text-foreground mb-3">{section.title}</h2>
                <div className="text-sm text-muted-foreground leading-relaxed">{section.content}</div>
              </motion.section>
            ))}
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
