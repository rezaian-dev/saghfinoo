import { toPersianDigits, formatPersianDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { TicketDetail } from "@/lib/user/ticket-queries";

// Chat-style thread. User messages align to the start, staff replies to the end (RTL-aware via logical properties).
export default function TicketThread({ messages, viewer }: { messages: TicketDetail["messages"]; viewer: "user" | "admin" }) {
  return (
    <ol className="grid gap-3" aria-label="گفتگوی تیکت">
      {messages.map((m) => {
        const mine = m.authorRole === viewer;
        return (
          <li key={m.id} className={cn("flex", mine ? "justify-start" : "justify-end")}>
            <article className={cn("max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[70%]", mine ? "rounded-ts-sm bg-tint-1 text-gray-12" : "rounded-te-sm bg-gray-2 text-gray-12")}>
              <p className="whitespace-pre-line">{m.body}</p>
              <time dateTime={m.createdAt} className="mt-1 block text-[11px] text-gray-8">
                {m.authorRole === "admin" ? "پشتیبانی · " : ""}
                {toPersianDigits(formatPersianDate(m.createdAt))}
              </time>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
