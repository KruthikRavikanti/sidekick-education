import type { Metadata } from "next";
import Link from "next/link";
import { QuietPage } from "@/components/account-session";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <QuietPage title="We can’t find that page.">
      <p>It may have moved, or the address has a typo in it.</p>
      <Link className="button primary" href="/" prefetch={false}>
        Go to Sidekick
      </Link>
    </QuietPage>
  );
}
