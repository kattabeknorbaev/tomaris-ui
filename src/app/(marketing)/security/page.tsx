import type { Metadata } from "next";
import SecurityClient from "./page-client";

export const metadata: Metadata = {
  title: "Security",
  description: "How to protect your account and manage your chat history.",
  alternates: { canonical: "/security" },
};

export default function SecurityPage() {
  return <SecurityClient />;
}
