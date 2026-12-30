import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-pages";

export const metadata: Metadata = { title: "Create your account" };

export default function SignupPage() {
  return <AuthPage signup />;
}
