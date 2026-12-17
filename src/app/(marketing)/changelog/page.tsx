import type { Metadata } from "next";
import ChangelogClient from "./page-client";

export const metadata: Metadata = {
  title: "Release notes",
  description: "Read about changes to Tomaris chat.",
  alternates: { canonical: "/changelog" },
};

export default function ChangelogPage() {
  return <ChangelogClient />;
}
