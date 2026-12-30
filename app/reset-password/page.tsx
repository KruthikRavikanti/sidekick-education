import type { Metadata } from "next";
import { ResetPasswordPage } from "@/components/email-account-pages";

export const metadata: Metadata = { title: "Choose a new password" };

export default function Page() {
  return <ResetPasswordPage />;
}
