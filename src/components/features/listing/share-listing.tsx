"use client";

import { useSyncExternalStore } from "react";
import { Link2, MessageCircle, Send, Share2, X } from "lucide-react";
import { notifyError, notifySuccess } from "@/lib/toast";

const noopSubscribe = () => () => {};

// Share links follow the platforms' documented share URLs:
// Telegram: https://t.me/share/url?url=&text=  ·  WhatsApp click-to-chat: https://wa.me/?text=
// X intent: https://twitter.com/intent/tweet?url=&text=  ·  Web Share API: navigator.share (MDN)
export default function ShareListing({ title, path }: { title: string; path: string }) {
  const origin = useSyncExternalStore(noopSubscribe, () => window.location.origin, () => "");
  const canNativeShare = useSyncExternalStore(noopSubscribe, () => typeof navigator.share === "function", () => false);
  const url = origin + path;

  const text = `${title} - سقفینو`;
  const encoded = { url: encodeURIComponent(url), text: encodeURIComponent(text) };
  const channels = [
    { label: "تلگرام", href: `https://t.me/share/url?url=${encoded.url}&text=${encoded.text}`, icon: Send },
    { label: "واتساپ", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, icon: MessageCircle },
    { label: "ایکس", href: `https://twitter.com/intent/tweet?url=${encoded.url}&text=${encoded.text}`, icon: X },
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

  const chip = "inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-4 bg-white px-3 text-xs font-medium text-gray-12 transition-colors hover:border-primary hover:text-primary";

  return (
    <div role="group" aria-label="اشتراک‌گذاری آگهی" className="flex flex-wrap items-center gap-2">
      {canNativeShare && (
        <button type="button" onClick={nativeShare} className={chip}>
          <Share2 className="size-4" aria-hidden /> اشتراک‌گذاری
        </button>
      )}
      {channels.map(({ label, href, icon: Icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={chip}>
          <Icon className="size-4" aria-hidden /> {label}
        </a>
      ))}
      <button type="button" onClick={copy} className={chip}>
        <Link2 className="size-4" aria-hidden /> کپی لینک
      </button>
    </div>
  );
}
