// Admin access: a session whose user has role "admin". Server only.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/auth";

export const isAdminRole = (role: unknown): boolean => role === "admin";

// Returns the signed-in admin or redirects: guests go to sign-in on the site, others to the home page.
export async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");
  if (!isAdminRole((session.user as { role?: unknown }).role)) redirect("/");
  return session.user;
}
