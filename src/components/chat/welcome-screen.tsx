"use client";

import { authClient } from "@/lib/auth-client";
import { useI18n } from "@/components/shared/i18n-provider";
import { TomarisMark } from "@/components/shared/tomaris-mark";
import styles from "./chat.module.css";

export function WelcomeScreen() {
  const { data: session } = authClient.useSession();
  const { t } = useI18n();

  // First name from the account (Google name, else the email's local part).
  const rawName = session?.user?.name || session?.user?.email?.split("@")[0] || "";
  const firstName = rawName
    ? rawName.split(/[\s.]+/)[0].replace(/^\w/, (c) => c.toUpperCase())
    : "";

  const hour = new Date().getHours();
  const salutation =
    hour < 12 ? t.chat.goodMorning : hour < 18 ? t.chat.goodAfternoon : t.chat.goodEvening;

  return (
    <div className={styles.welcome}>
      <div className={styles.signature} aria-hidden="true">
        <TomarisMark size={38} />
      </div>
      <h1 suppressHydrationWarning className="text-ink">
        {firstName ? <>{salutation}, <bdi>{firstName}</bdi></> : salutation}
      </h1>
    </div>
  );
}
