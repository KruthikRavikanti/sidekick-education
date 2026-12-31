import type { Metadata } from "next";
import { ProfilePicker } from "@/components/profile-picker";
import { requireAccount } from "@/lib/server-account";

export const metadata: Metadata = { title: "Who’s learning today?" };

export default async function ProfilesPage() {
  await requireAccount("picker");
  return <ProfilePicker />;
}
