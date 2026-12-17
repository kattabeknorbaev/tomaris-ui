"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/components/shared/i18n-provider";

const CURL_EXAMPLE = `curl https://api.tomaris.ai/v1/chat/completions \\
  -H "Authorization: Bearer $TOMARIS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "tomaris-27b",
    "messages": [
      {"role": "user", "content": "Salom! O'zbekiston haqida ayting."}
    ]
  }'`;

export default function ApiPage() {
  const { t } = useI18n();

  return (
    <main id="main" className="pt-16">
      <section className="relative py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <header>
            <p className="font-mono text-xs tracking-widest text-mute uppercase">{t.apiPage.eyebrow}</p>
            <h1 className="mt-5 text-4xl font-medium tracking-[-0.05em] text-balance sm:text-6xl">{t.apiPage.title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-body">{t.apiPage.subtitle}</p>
          </header>

          {/* Code example */}
          <div className="mt-12 border-t border-hairline pt-9">
            <h2 className="mb-2 text-xl font-medium tracking-tight">{t.apiPage.exampleTitle}</h2>
            <p className="mb-5 text-sm text-muted-foreground">{t.apiPage.exampleNote}</p>
            <div className="overflow-x-auto rounded-2xl border border-border bg-[#09090B] p-4 sm:p-6">
              <pre className="font-mono text-[13px] leading-relaxed text-[#E4E4E7]">
                <code>{CURL_EXAMPLE}</code>
              </pre>
            </div>
          </div>

          {/* FAQ */}
          <div className="mt-12 border-t border-hairline pt-9">
            <h2 className="mb-4 text-xl font-medium tracking-tight">{t.apiPage.faqTitle}</h2>
            <div className="space-y-1">
              {t.apiPage.faq.map((item) => (
                <details key={item.q} className="group border-b border-hairline py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
                    {item.q}
                    <span className="ml-4 text-muted-foreground transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-12 border-t border-hairline pt-9">
            <h2 className="text-2xl font-medium tracking-tight">{t.apiPage.ctaTitle}</h2>
            <p className="mt-3 max-w-xl text-muted-foreground">{t.apiPage.ctaDesc}</p>
            <Link
              href="https://tomaris.ai/contact"
              className="btn-lift mt-6 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-deep"
            >
              {t.apiPage.ctaButton}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
