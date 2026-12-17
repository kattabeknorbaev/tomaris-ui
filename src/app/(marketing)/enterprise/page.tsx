import type { Metadata } from "next";
import EnterpriseClient from "./page-client";

export const metadata: Metadata = {
  title: "Tomaris for teams",
  description: "Explore ways to answer support questions in Uzbek and review replies with your team.",
  alternates: { canonical: "/enterprise" },
};

export default function EnterprisePage() {
  return <EnterpriseClient />;
}
