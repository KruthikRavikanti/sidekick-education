import type { Metadata } from "next";
import "./globals.css";
import "./accounts.css";
import "./learning.css";
import "./games.css";
import "./lessons.css";
import "./color-blocks.css";
import "./portal.css";
import "./practice.css";
import "./tour.css";
import "./website.css";
import { AccountSessionProvider } from "@/components/account-session";
import { TourGuide } from "@/components/tour";

export const metadata: Metadata = {
  title: { default: "Sidekick · Little steps, big possibilities", template: "%s · Sidekick" },
  description:
    "A little support for every learner, and a clearer view for parents. Snap a photo of any math or reading homework, and Sidekick helps with what comes next.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AccountSessionProvider>{children}</AccountSessionProvider>
        <TourGuide />
      </body>
    </html>
  );
}
