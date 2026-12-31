import type { Metadata } from "next";
import { RecoveryPage } from "@/components/auth-pages";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return <RecoveryPage />;
}
