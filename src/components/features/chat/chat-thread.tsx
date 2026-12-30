"use client";

// Live conversation: messages arrive over Server-Sent Events; sending uses a server action with an optimistic row.
import { useEffect, useRef, useState, useTransition } from "react";
import { sendMessage } from "@/lib/chat/actions";
import type { ChatMessage } from "@/lib/chat/queries";
import { toPersianDigits } from "@/lib/format";

const time = (iso: string) => new Date(iso).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });

export default function ChatThread({ conversationId, me, initial }: { conversationId: string; me: string; initial: ChatMessage[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [live, setLive] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const last = useRef(initial.at(-1)?.createdAt);

  // Subscribe to new messages; EventSource reconnects by itself and resumes after the last message.
  useEffect(() => {
    const url = () => `/api/chat/${conversationId}/stream${last.current ? `?after=${encodeURIComponent(last.current)}` : ""}`;
    const source = new EventSource(url());
    const onMessage = (ev: MessageEvent) => {
      const m = JSON.parse(ev.data) as ChatMessage;
      last.current = m.createdAt;
      setMessages((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
    };
    source.onopen = () => setLive(true);
    source.onerror = () => setLive(false);
    source.addEventListener("message", onMessage);
    return () => source.close();
  }, [conversationId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setError(null);
    const optimistic: ChatMessage = { id: `tmp-${Date.now()}`, senderId: me, text, createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, optimistic]);
    setDraft("");
    startTransition(async () => {
      const res = await sendMessage(conversationId, { text });
      if (!res.ok) {
        setError(res.error);
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
        setDraft(text);
      }
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-gray-8" role="status">{live ? "متصل؛ پیام‌ها بلافاصله نمایش داده می‌شوند" : "در حال اتصال…"}</p>
      <div className="flex h-96 min-h-72 flex-col gap-2 overflow-y-auto rounded-xl border border-gray-4 bg-white p-4" role="log" aria-live="polite">
        {messages.length === 0 && <p className="m-auto text-sm text-gray-8">هنوز پیامی نیست. اولین پیام را بفرستید.</p>}
        {messages.map((m) => {
          const mine = m.senderId === me;
          return (
            <div key={m.id} className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${mine ? "self-end bg-primary text-white" : "self-start bg-gray-2 text-gray-12"}`}>
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
              <p className={`mt-1 text-xs ${mine ? "text-white/80" : "text-gray-8"}`}>{toPersianDigits(time(m.createdAt))}</p>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      {error && <p role="alert" className="rounded-lg bg-tint-1 px-4 py-3 text-sm text-shade-1">{error}</p>}
      <form onSubmit={submit} className="flex gap-2">
        <label className="sr-only" htmlFor="chat-draft">متن پیام</label>
        <input id="chat-draft" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={1000} placeholder="پیام خود را بنویسید"
          className="h-11 min-w-0 flex-1 rounded-lg border border-gray-5 bg-white px-3 text-sm text-gray-12 outline-none focus:border-primary" />
        <button type="submit" disabled={pending || !draft.trim()} className="h-11 rounded-lg bg-primary px-5 text-sm text-white disabled:opacity-60">ارسال</button>
      </form>
      <p className="text-xs text-gray-8">هرگز کد تأیید یا رمز عبور خود را در گفتگو نفرستید.</p>
    </div>
  );
}
