import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { SessionView } from "./account-types";

/** The session, null when nobody is signed in, or undefined when the server could not be asked. */
export async function serverSession(): Promise<SessionView | null | undefined> {
  const cookie = (await cookies()).toString();
  if (!cookie) return null;
  try {
    const response = await fetch(
      `${process.env.BACKEND_URL || "http://127.0.0.1:8000"}/api/auth/session`,
      {
        headers: { Cookie: cookie },
        cache: "no-store",
      },
    );
    if (response.ok) return await response.json();
    return response.status === 401 ? null : undefined;
  } catch {
    return undefined;
  }
}

export async function requireAccount(mode?: SessionView["mode"]) {
  const session = await serverSession();
  // A server that is restarting has not signed anyone out. The page opens, and its own check (RequireMode) keeps
  // trying and then shows it, or sends the family to the right place. Nothing private is in the page itself.
  if (session === undefined) return;
  if (!session) redirect("/login");
  if (session.verificationRequired) redirect("/verify-email");
  if (mode === "parent" && session.mode !== "parent")
    redirect("/parent/unlock");
  if (mode === "kid" && (session.mode !== "kid" || !session.activeKid))
    redirect("/profiles");
  if (mode === "picker" && session.mode !== "picker")
    redirect(session.mode === "kid" ? "/kid" : "/parent/dashboard");
}
