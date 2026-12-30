"use client";

import { lazy, Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useMediaQuery } from "@/hooks/use-media-query";
import { ChevronLeft, CircleUser, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
// Login modal and its form code load only when opened (React.lazy avoids Next.js preloading them on every page).
const AuthModal = lazy(() => import("@/components/features/auth/auth-modal/auth-modal"));
import { useAppStore } from "@/stores/app-store";
import { notifyError } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { SiteIcon } from "@/lib/site/site-icon";
import type { MenuItem } from "@/lib/site/site-content-types";
import { authClient } from "@/lib/auth/auth-client";

// Items hidden from the mobile menu outside the profile pages (ids from the menu data).
const HIDDEN_OUTSIDE_PROFILE = new Set([2, 3, 9]);
const DESKTOP_QUERY = "(min-width: 768px)";

// Top bar for every visitor. One component for both layouts; the breakpoint is the 768px `md` variant.
export default function Header({ desktopMenu, mobileMenu }: { desktopMenu: MenuItem[]; mobileMenu: MenuItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const setUser = useAppStore((s) => s.setUser);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const [authOpen, setAuthOpen] = useState({ main: false, mobile: false });
  const [menuOpen, setMenuOpen] = useState(false);

  const userName = user?.fullName?.split(" ")[0] ?? user?.firstName?.split(" ")[0];
  const isProfilePage = pathname.startsWith("/profile");
  const mobileItems = isProfilePage ? mobileMenu : mobileMenu.filter((item) => !HIDDEN_OUTSIDE_PROFILE.has(item.id));

  // Register an ad only when logged in.
  const handleRegister = () => {
    if (user) {
      setMenuOpen(false);
      router.push("/register");
    } else {
      notifyError("لطفاً ابتدا وارد حساب کاربری خود شوید!");
    }
  };

  // Open the login modal for the active layout.
  const openLogin = () => setAuthOpen((prev) => ({ ...prev, [isDesktop ? "main" : "mobile"]: true }));

  const logout = async () => {
    setMenuOpen(false);
    await authClient.signOut();
    setUser(null);
    router.replace("/");
  };

  return (
    <>
      {/* 🖥️ Desktop bar */}
      <div className="hidden h-28.75 items-center justify-between rounded-2xl bg-white px-9 shadow-md md:flex">
        <nav className="flex min-w-0 items-center gap-12">
          <Link href="/" aria-label="صفحه اصلی">
            <Image src="/images/logos/logo.png" alt="سقفینو" width={131} height={63} className="h-auto w-32.75" priority />
          </Link>
          <ul className="flex items-center gap-7 whitespace-nowrap">
            {desktopMenu.map(({ id, name, path }) => (
              <li key={id}>
                <Link
                  href={path}
                  className={cn(
                    "text-base text-gray-11 transition-colors hover:text-primary",
                    pathname.includes(path) && "text-primary",
                  )}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          {user ? (
            <Link href="/profile" className="flex items-center gap-2 text-gray-11">
              {user.image ? (
                <Image src={user.image} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
              ) : (
                <CircleUser className="size-6" />
              )}
              <span>{userName}</span>
            </Link>
          ) : (
            <Button variant="link" className="text-base text-gray-11" onClick={openLogin}>
              ورود
            </Button>
          )}
          <Button variant="outline" className="h-10 rounded-lg border-primary px-6 text-base text-primary hover:bg-tint-1" onClick={handleRegister}>
            ثبت آگهی
          </Button>
        </div>
      </div>

      {/* 📱 Mobile bar */}
      <div className="flex h-14.5 items-center justify-between rounded-2xl bg-white px-4 shadow-md md:hidden">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="باز کردن منو">
              <Menu className="size-6 text-gray-11" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-70 gap-0 p-0">
            <SheetHeader className="p-4">
              <SheetTitle className="sr-only">منوی سقفینو</SheetTitle>
              <SheetDescription className="sr-only">دسترسی به بخش‌های سایت</SheetDescription>
            </SheetHeader>

            <div className="border-b p-4">
              {user ? (
                <SheetClose asChild>
                  <Link href="/profile" className="flex items-center gap-3 text-gray-11">
                    {user.image ? (
                      <Image src={user.image} alt="" width={56} height={56} className="size-14 rounded-full object-cover" />
                    ) : (
                      <CircleUser className="size-14" />
                    )}
                    <span>{userName}</span>
                    <ChevronLeft className="ms-auto size-5" />
                  </Link>
                </SheetClose>
              ) : (
                <button
                  type="button"
                  className="flex items-center gap-2 text-gray-11"
                  onClick={() => {
                    setMenuOpen(false);
                    openLogin();
                  }}
                >
                  <CircleUser className="size-5" />
                  <span>ورود یا ثبت‌ نام</span>
                </button>
              )}
            </div>

            <ul className="flex flex-col">
              {mobileItems.map((item) => {
                const row = "flex w-full items-center gap-3 border-b px-4 py-4 text-gray-11";
                if (item.id === 1) {
                  return (
                    <li key={item.id}>
                      <button type="button" className={row} onClick={handleRegister}>
                        {item.icon && <SiteIcon name={item.icon} />}
                        <span>{item.label}</span>
                        <ChevronLeft className="ms-auto size-5" />
                      </button>
                    </li>
                  );
                }
                if (item.type === "logout") {
                  return (
                    <li key={item.id}>
                      <AlertDialog>
                        <AlertDialogTrigger className={row}>
                          {item.icon && <SiteIcon name={item.icon} />}
                          <span>{item.label}</span>
                          <ChevronLeft className="ms-auto size-5" />
                        </AlertDialogTrigger>
                        <AlertDialogContent dir="rtl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>خروج از حساب کاربری</AlertDialogTitle>
                            <AlertDialogDescription>
                              آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>خیر</AlertDialogCancel>
                            <AlertDialogAction onClick={logout}>بله</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </li>
                  );
                }
                return (
                  <li key={item.id}>
                    <SheetClose asChild>
                      <Link
                        href={item.path}
                        className={cn(row, pathname.includes(item.path) && "text-primary")}
                      >
                        {item.icon && <SiteIcon name={item.icon} />}
                        <span>{item.label}</span>
                        <ChevronLeft className="ms-auto size-5" />
                      </Link>
                    </SheetClose>
                  </li>
                );
              })}
            </ul>
          </SheetContent>
        </Sheet>

        <Link href="/" aria-label="صفحه اصلی">
          <Image src="/images/logos/logo.png" alt="سقفینو" width={73} height={35} className="h-auto w-18.25" priority />
        </Link>

        <Button size="sm" className="rounded-lg bg-primary text-white hover:bg-shade-3" onClick={handleRegister}>
          ثبت آگهی
        </Button>
      </div>

      {(authOpen.main || authOpen.mobile) && (
        <Suspense fallback={null}>
          <AuthModal modalState={authOpen} setIsOpenModal={setAuthOpen} />
        </Suspense>
      )}
    </>
  );
}
