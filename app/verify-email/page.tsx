import type { Metadata } from "next";
import { VerifyEmailPage } from "@/components/email-account-pages";

export const metadata: Metadata = { title: "Verify your email" };

export default function Page() {
  return <VerifyEmailPage />;
}
