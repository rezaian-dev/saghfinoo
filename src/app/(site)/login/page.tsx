import type { Metadata } from "next";
import AuthPage from "@/components/features/auth/auth-page";

export const metadata: Metadata = { title: "ورود یا ثبت‌نام | سقفینو", description: "ورود یا ثبت‌نام در سقفینو با شماره موبایل.", robots: { index: false, follow: false } };

// Only same-site paths are allowed as the return address (blocks open redirects).
const safeNext = (value: string | string[] | undefined) => {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/login") ? v : "/";
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  return <AuthPage next={safeNext(next)} />;
}
