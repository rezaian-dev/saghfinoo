// Current user helpers for account pages. Server only.
import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";

export type CurrentUser = { id: string; name: string; username?: string | null; role?: string | null };

// Returns the signed-in user, or null for guests (pages decide how to show that).
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = session.user as { id: string; name: string; username?: string | null; role?: string | null };
  return { id: user.id, name: user.name, username: user.username, role: user.role };
}
