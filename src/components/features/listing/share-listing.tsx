"use client";

import { useSyncExternalStore } from "react";
import { Popover } from "radix-ui";
import { Link2, MessageCircle, Send, Share2, X } from "lucide-react";
import { notifyError, notifySuccess } from "@/lib/toast";

const noopSubscribe = () => () => {};

// Share links follow the platforms' documented share URLs:
// Telegram: https://t.me/share/url?url=&text=  ·  WhatsApp click-to-chat: https://wa.me/?text=
// X intent: https://twitter.com/intent/tweet?url=&text=  ·  Web Share API: navigator.share (MDN)
// One trigger opens a popover, so the listing header stays uncluttered.
export default function ShareListing({ title, path }: { title: string; path: string }) {
  const origin = useSyncExternalStore(noopSubscribe, () => window.location.origin, () => "");
  const canNativeShare = useSyncExternalStore(noopSubscribe, () => typeof navigator.share === "function", () => false);
  const url = origin + path;

  const text = `${title} - سقفینو`;
  const encoded = { url: encodeURIComponent(url), text: encodeURIComponent(text) };
  const channels = [
    { label: "تلگرام", href: `https://t.me/share/url?url=${encoded.url}&text=${encoded.text}`, icon: Send, tone: "bg-sky-500" },
    { label: "واتساپ", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, icon: MessageCircle, tone: "bg-emerald-500" },
    { label: "ایکس", href: `https://twitter.com/intent/tweet?url=${encoded.url}&text=${encoded.text}`, icon: X, tone: "bg-gray-12" },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      notifySuccess("لینک آگهی کپی شد");
    } catch {
      notifyError("کپی لینک انجام نشد");
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: text, url });
    } catch {
      // The user dismissed the share sheet; nothing to report.
    }
  };

  return (
    <Popover.Root>
      <Popover.Trigger className="inline-flex h-10 items-center gap-2 rounded-xl border border-gray-4 bg-white px-4 text-sm font-medium text-gray-12 shadow-sm transition-all duration-200 hover:-translate-y-px hover:border-primary hover:text-primary hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary data-[state=open]:border-primary data-[state=open]:text-primary">
        <Share2 className="size-4" aria-hidden /> اشتراک‌گذاری
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="animate-reveal-3d z-50 w-64 origin-top-right rounded-2xl border border-gray-4 bg-white p-3 shadow-2xl"
        >
          <p className="px-2 pb-2 text-xs font-bold text-gray-8">اشتراک‌گذاری آگهی</p>
          <ul className="grid grid-cols-3 gap-2">
            {channels.map(({ label, href, icon: Icon, tone }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center gap-2 rounded-xl p-2 text-xs text-gray-12 transition-colors hover:bg-gray-2"
                >
                  <span className={`grid size-11 place-items-center rounded-full text-white shadow-md transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 ${tone}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col gap-1.5 border-t border-gray-4 pt-3">
            {canNativeShare && (
              <button type="button" onClick={nativeShare} className="flex h-9 items-center gap-2 rounded-lg px-2 text-sm text-gray-12 transition-colors hover:bg-gray-2">
                <Share2 className="size-4 text-primary" aria-hidden /> اشتراک با برنامه‌های دستگاه
              </button>
            )}
            <button type="button" onClick={copy} className="flex h-9 items-center gap-2 rounded-lg px-2 text-sm text-gray-12 transition-colors hover:bg-gray-2">
              <Link2 className="size-4 text-primary" aria-hidden /> کپی لینک
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
