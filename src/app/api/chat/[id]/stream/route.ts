// Server-Sent Events for one conversation. Clients get new messages as they are written (polled on the server every 2 s).
// The stream closes after 5 minutes; EventSource reconnects and resumes from the last message time.
import type { NextRequest } from "next/server";
import { getConversationFor, readMessages } from "@/lib/chat/queries";
import { getCurrentUser } from "@/lib/user/session";

export const dynamic = "force-dynamic";

const POLL_MS = 2000;
const MAX_MS = 5 * 60 * 1000;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("unauthorized", { status: 401 });
  const { id } = await params;
  const conv = await getConversationFor(id, user.id);
  if (!conv) return new Response("forbidden", { status: 403 });

  const afterParam = req.nextUrl.searchParams.get("after");
  let cursor = afterParam && !Number.isNaN(Date.parse(afterParam)) ? new Date(afterParam) : new Date();
  const encoder = new TextEncoder();
  const started = Date.now();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: string) => controller.enqueue(encoder.encode(data));
      send(": connected\n\n");
      let tick = 0;
      const timer = setInterval(async () => {
        try {
          if (req.signal.aborted || Date.now() - started > MAX_MS) {
            clearInterval(timer);
            controller.close();
            return;
          }
          const fresh = await readMessages(id, cursor);
          for (const m of fresh) {
            cursor = new Date(m.createdAt);
            send(`event: message\ndata: ${JSON.stringify(m)}\n\n`);
          }
          if (++tick % 10 === 0) send(": ping\n\n");
        } catch {
          clearInterval(timer);
          controller.close();
        }
      }, POLL_MS);
      req.signal.addEventListener("abort", () => {
        clearInterval(timer);
        try { controller.close(); } catch { /* already closed */ }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
