import type { Metadata } from "next";
import ApiClient from "./page-client";

export const metadata: Metadata = {
  title: "Tomaris API",
  description: "Connect your application to Tomaris with an OpenAI-compatible client.",
  alternates: { canonical: "/api" },
};

export default function ApiPage() {
  return <ApiClient />;
}
