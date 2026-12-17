"use client";

import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { TomarisLockup, TomarisMark } from "@/components/shared/tomaris-mark";
import styles from "@/components/chat/chat.module.css";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  const homeHref = process.env.NODE_ENV === "development" ? "/" : "https://tomaris.ai";

  return (
    <div className={styles.access}>
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-[clamp(12px,4vw,64px)] py-3">
        <a href={homeHref} className="flex min-h-11 items-center">
          <TomarisLockup />
        </a>
        <LanguageSwitcher />
      </header>
      <main className="mx-auto my-auto w-full max-w-[432px] px-6 py-12">
        <div className={styles.signature} aria-hidden="true">
          <TomarisMark size={38} />
        </div>
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}
