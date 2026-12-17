import type { Metadata } from "next";
import WaitlistClient from "./page-client";

export const metadata: Metadata = {
  title: "Join the waitlist",
  description: "Leave your email to hear when access opens.",
  alternates: { canonical: "/waitlist" },
};

export default function WaitlistPage() {
  return <WaitlistClient />;
}
