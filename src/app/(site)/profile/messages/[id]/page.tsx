import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ChatThread from "@/components/features/chat/chat-thread";
import { getConversationFor, readMessages } from "@/lib/chat/queries";
import { getCurrentUser } from "@/lib/user/session";
import Breadcrumb from "@/components/features/shared/breadcrumb";

export const metadata: Metadata = { title: "گفتگو | سقفینو", robots: { index: false, follow: false } };

type Params = Promise<{ id: string }>;

// One conversation. Only the buyer and the owner can open it; everyone else gets 404.
export default async function ConversationPage({ params }: { params: Params }) {
  const user = await getCurrentUser();
  if (!user) redirect("/profile/messages");
  const { id } = await params;
  const conv = await getConversationFor(id, user.id);
  if (!conv) notFound();
  const initial = await readMessages(id);
  return (
    <main className="container flex max-w-2xl flex-col gap-4 pb-16 pt-23.25">
      <Breadcrumb items={[{ label: "حساب کاربری", href: "/profile" }, { label: "پیام‌ها", href: "/profile/messages" }, { label: `گفتگوی آگهی ${conv.listingId}` }]} />
      <ChatThread conversationId={id} me={user.id} initial={initial} />
    </main>
  );
}
