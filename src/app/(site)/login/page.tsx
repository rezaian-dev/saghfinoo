import type { Metadata } from "next";
import AuthPage from "@/components/features/auth/auth-page";
import { safeNext } from "@/lib/auth/safe-next";

export const metadata: Metadata = { title: "ورود | سقفینو", description: "ورود به حساب کاربری سقفینو با شماره موبایل.", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  return <AuthPage mode="login" next={safeNext(next)} />;
}
