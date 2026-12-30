"use client";

// "Message the owner" on a listing. Guests and owners get a clear message instead of a dead button.
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { startConversation } from "@/lib/chat/actions";

export default function StartChatButton({ listingId }: { listingId: number }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-2">
      <button type="button" disabled={pending} onClick={() => startTransition(async () => {
        setError(null);
        const res = await startConversation(listingId);
        if (res.ok) router.push(`/profile/messages/${res.id}`);
        else setError(res.error);
      })} className="inline-flex h-11 items-center justify-center rounded-lg border border-primary text-sm font-medium text-primary disabled:opacity-60">
        {pending ? "در حال باز کردن گفتگو…" : "پیام به مالک آگهی"}
      </button>
      {error && <p role="alert" className="text-xs text-shade-1">{error}</p>}
    </div>
  );
}
