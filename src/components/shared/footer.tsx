"use client";

import Link from "next/link";
import Image from "next/image";
import { MessageSquarePlus } from "lucide-react";
import { useI18n } from "./i18n-provider";
import { SHOW_FEEDBACK_EVENT } from "@/components/shared/feedback-dialog";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-border bg-canvas">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <Image src="/logo.png" alt="Tomaris" width={22} height={22} className="rounded-sm" />
              <span className="text-sm font-semibold text-ink">Tomaris</span>
            </Link>
            <p className="mt-4 text-body-sm text-muted-foreground leading-relaxed max-w-xs">{t.footer.description}</p>
          </div>
          <div>
            <h4 className="text-caption font-semibold text-muted-foreground uppercase tracking-wider mb-3">{t.footer.product}</h4>
            <ul className="space-y-2">
              <li><Link href="/#features" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.footer.features}</Link></li>
              <li><Link href="/enterprise" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.nav.enterprise}</Link></li>
              <li><Link href="/api" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.nav.api}</Link></li>
              <li><Link href="/waitlist" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.hero.cta2}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-caption font-semibold text-muted-foreground uppercase tracking-wider mb-3">{t.footer.company}</h4>
            <ul className="space-y-2">
              <li><Link href="https://tomaris.ai/about" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.footer.about}</Link></li>
              <li><Link href="https://tomaris.ai/blog" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.footer.blog}</Link></li>
              <li><Link href="/help" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.footer.helpCenter}</Link></li>
              <li><Link href="/changelog" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.footer.changelog}</Link></li>
              <li><Link href="https://tomaris.ai/contact" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.footer.contact}</Link></li>
              <li><a href="mailto:support@tomaris.ai" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">support@tomaris.ai</a></li>
              <li><a href="https://tomaris.ai" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">tomaris.ai</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-caption font-semibold text-muted-foreground uppercase tracking-wider mb-3">{t.footer.legal}</h4>
            <ul className="space-y-2">
              <li><Link href="/security" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.footer.security}</Link></li>
              <li><Link href="/security#privacy" className="text-body-sm text-muted-foreground hover:text-ink transition-colors duration-150">{t.footer.privacy}</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
          <p className="text-caption">{t.footer.rights.replace("{year}", new Date().getFullYear().toString())}</p>
          <div className="flex items-center gap-5">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent(SHOW_FEEDBACK_EVENT))}
              className="flex items-center gap-1.5 text-caption text-muted-foreground hover:text-ink transition-colors duration-150"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              {t.feedback.button}
            </button>
            <p className="text-caption">{t.footer.builtIn}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
