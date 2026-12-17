"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Zap,
  Languages,
  Bot,
  Eye,
  ChevronDown,
  Send,
} from "lucide-react";
import { useI18n } from "@/components/shared/i18n-provider";
import { EASE } from "@/lib/motion";

const featureIcons = [Languages, Eye, Bot];

// Hero entrance — staggered fade-up, each element ≤300ms per DESIGN.md.
const heroContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};
const heroItem = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
};

export default function HomePage() {
  const { t } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  return (
    <>
      <main id="main">
        {/* ===== HERO ===== */}
        <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28">
          <div className="hero-backdrop" aria-hidden="true" />
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate="visible"
            className="relative mx-auto max-w-3xl px-5 text-center sm:px-8"
          >
            <motion.div variants={heroItem} className="mb-6 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1.5 text-[13px] font-medium text-primary-soft">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
                {t.hero.eyebrow}
              </span>
            </motion.div>
            <motion.h1 variants={heroItem} className="text-display text-ink-strong">
              {t.hero.headline}
            </motion.h1>
            <motion.p variants={heroItem} className="mt-5 text-body-lg text-muted-foreground max-w-xl mx-auto">
              {t.hero.subheadline}
            </motion.p>
            <motion.div variants={heroItem} className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href={process.env.NODE_ENV === "development" ? "/app" : "https://chat.tomaris.ai"} className="btn-lift inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-on-primary shadow-[0_4px_16px_-4px_rgba(15,143,111,0.5)] hover:bg-primary-deep">
                {t.hero.cta1} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link href="/waitlist" className="btn-lift inline-flex h-11 items-center gap-2 rounded-md border border-border bg-card px-5 text-sm font-semibold text-ink hover:border-hairline-soft hover:bg-surface-2">
                {t.hero.cta2}
              </Link>
            </motion.div>

            {/* Chat mock */}
            <motion.div
              variants={heroItem}
              className="mt-12 rounded-xl border border-border bg-card text-left overflow-hidden shadow-[var(--shadow-lg)]"
            >
              <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <span className="text-caption ml-2 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Tomaris
                </span>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex justify-end">
                  <div className="rounded-lg rounded-br-sm bg-primary/10 px-3 py-2 text-body-sm text-ink">Salom! Qanday yordam bera olasiz?</div>
                </div>
                <div className="flex gap-2.5">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-primary text-[10px] font-semibold text-on-primary">T</div>
                  <div className="rounded-lg rounded-bl-sm bg-surface-2 px-3 py-2 text-body-sm text-muted-foreground">
                    {t.chat.greeting}
                    <div className="mt-1.5 flex gap-0.5">
                      <span className="typing-dot inline-block h-1 w-1 rounded-full bg-primary" />
                      <span className="typing-dot inline-block h-1 w-1 rounded-full bg-primary" />
                      <span className="typing-dot inline-block h-1 w-1 rounded-full bg-primary" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="border-t border-border px-4 py-2.5">
                <div className="flex items-center gap-2 rounded-md border border-border bg-canvas-soft px-3 py-2 text-body-sm text-mute">
                  <span className="flex-1">{t.chat.placeholder}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-primary text-on-primary">
                    <Send className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* ===== FEATURES ===== */}
        <section id="features" className="border-t border-border py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <div className="text-center mb-12">
              <p className="text-eyebrow mb-3">{t.features.eyebrow}</p>
              <h2 className="text-heading-1 text-ink-strong">{t.features.title}</h2>
              <p className="mt-3 text-body text-muted-foreground max-w-lg mx-auto">{t.features.subtitle}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {t.features.items.map((f, i) => {
                const Icon = featureIcons[i] || Zap;
                return (
                  <div key={f.title} className="card-lift group rounded-xl border border-border bg-card p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-on-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-heading-3">{f.title}</h3>
                    <p className="mt-1.5 text-body-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="border-t border-border py-20 sm:py-24">
          <div className="mx-auto max-w-2xl px-5 sm:px-8">
            <div className="text-center mb-10">
              <p className="text-eyebrow mb-3">{t.faq.eyebrow}</p>
              <h2 className="text-heading-1 text-ink-strong">{t.faq.title}</h2>
            </div>
            <div className="divide-y divide-border">
              {t.faq.items.map((faq, i) => (
                <div key={i}>
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    aria-expanded={openFaq === i}
                    aria-controls={`faq-answer-${i}`}
                    className="flex w-full items-center justify-between py-4 text-left"
                  >
                    <span className="text-body-sm font-semibold text-ink pr-4">{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 ${openFaq === i ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {openFaq === i && (
                    <p id={`faq-answer-${i}`} className="pb-4 text-body-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
