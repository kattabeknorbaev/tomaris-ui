import type { Metadata } from "next";
import HelpClient from "./page-client";

export const metadata: Metadata = {
  title: "Help center",
  description: "Find answers about chats, files and keyboard shortcuts.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  return <HelpClient />;
}
