import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-pages";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return <AuthPage />;
}
