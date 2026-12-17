"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { useI18n } from "@/components/shared/i18n-provider";
import styles from "./chat.module.css";

export function ConnectionNotice() {
  const { t } = useI18n();
  const [status, setStatus] = useState<"initial" | "checking" | "error" | "ok">("initial");

  useEffect(() => {
    if (status !== "initial" && status !== "checking") return;
    const controller = new AbortController();
    // A retry only checks availability. It never sends the user's draft.
    fetch("/api/chat", { signal: controller.signal, cache: "no-store" })
      .then(response => {
        if (!controller.signal.aborted) setStatus(response.ok ? "ok" : "error");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [status]);

  if (status === "initial" || status === "ok") return null;
  const checking = status === "checking";
  return (
    <div className={styles.notice}>
      <span role="status">{checking ? t.chat.checking : t.chat.demoBanner}</span>
      <div>
        <button type="button" disabled={checking} onClick={() => setStatus("checking")}>
          <RotateCw size={14} aria-hidden="true" />{t.chat.checkAgain}
        </button>
        <a href="https://tomaris.ai/contact" target="_blank" rel="noopener noreferrer">
          {t.chat.requestDemo}<ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
