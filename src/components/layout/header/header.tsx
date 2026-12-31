"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, CircleUser, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
import { useSession } from "@/hooks/use-session";
import { notifyError } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { SiteIcon } from "@/lib/site/site-icon";
import type { MenuItem } from "@/lib/site/site-content-types";

// The login dialog loads only when first opened, so its code stays out of the shared bundle.

// Items hidden from the mobile menu outside the profile pages (ids from the menu data).
const HIDDEN_OUTSIDE_PROFILE = new Set([2, 3, 9]);
const ROW = "flex w-full items-center gap-3 border-b px-4 py-4 text-gray-11";
// Fixed box for the session area: wide enough for avatar, name and the login button.
const SESSION_SLOT = "flex h-10 w-44 shrink-0 items-center justify-end";

// Top bar for every visitor. Desktop and mobile bars share one tree; CSS `xl:` decides which one shows.
export default function Header({ desktopMenu, mobileMenu }: { desktopMenu: MenuItem[]; mobileMenu: MenuItem[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { status, user, setUser } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  const userName = user?.name.split(" ")[0];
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

  // Sign-in is a page now; it returns the user to the current page afterwards.
  const loginHref = `/login?next=${encodeURIComponent(pathname)}`;
  const openLogin = () => router.push(loginHref);

  const logout = async () => {
    setMenuOpen(false);
    await fetch("/api/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    setUser(null);
    router.replace("/");
  };

  // One fixed box for every state (loading, guest, signed in), so the CTA next to it never moves.
  const sessionSlot =
    status === "loading" ? (
      <div aria-hidden className={SESSION_SLOT}>
        <div className="flex items-center gap-2">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-4 w-20 rounded" />
        </div>
      </div>
    ) : (
      <div className={SESSION_SLOT}>
        {user ? (
          <Link href="/profile" className="flex min-w-0 items-center gap-2 text-gray-11">
            {user.image ? (
              <Image src={user.image} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gray-2">
                <CircleUser className="size-6" aria-hidden />
              </span>
            )}
            <span className="max-w-20 truncate">{userName}</span>
          </Link>
        ) : (
          <Button variant="link" className="text-base text-gray-11" onClick={openLogin}>
            ورود
          </Button>
        )}
      </div>
    );

  return (
    <>
      {/* Desktop bar */}
      <div className="hidden h-24 items-center justify-between rounded-2xl bg-white px-8 shadow-md xl:flex">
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
                    "relative inline-block py-1 text-base text-gray-11 transition-colors duration-200 hover:text-primary",
                    // Underline that grows from the start edge on hover and stays on the current section.
                    "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-right after:rounded-full after:bg-primary after:transition-transform after:duration-300 after:ease-out",
                    pathname.includes(path) ? "text-primary after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100",
                  )}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-4">
          {sessionSlot}
          <Button variant="outline" className="h-10 rounded-lg border-primary px-6 text-base text-primary hover:bg-tint-1" onClick={handleRegister}>
            ثبت آگهی
          </Button>
        </div>
      </div>

      {/* Mobile bar */}
      <div className="flex h-14.5 items-center justify-between rounded-2xl bg-white px-4 shadow-md xl:hidden">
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
              {status === "loading" ? (
                <Skeleton className="h-14 w-full rounded-lg" />
              ) : user ? (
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
                if (item.id === 1) {
                  return (
                    <li key={item.id}>
                      <button type="button" className={ROW} onClick={handleRegister}>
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
                        <AlertDialogTrigger className={ROW}>
                          {item.icon && <SiteIcon name={item.icon} />}
                          <span>{item.label}</span>
                          <ChevronLeft className="ms-auto size-5" />
                        </AlertDialogTrigger>
                        <AlertDialogContent dir="rtl">
                          <AlertDialogHeader>
                            <AlertDialogTitle>خروج از حساب کاربری</AlertDialogTitle>
                            <AlertDialogDescription>آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟</AlertDialogDescription>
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
                      <Link href={item.path} className={cn(ROW, pathname.includes(item.path) && "text-primary")}>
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

    </>
  );
}
