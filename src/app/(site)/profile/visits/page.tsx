import type { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import VisitList from "@/components/features/visits/visit-list";
import { listVisits } from "@/lib/user/alert-queries";
import { getCurrentUser } from "@/lib/user/session";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "درخواست‌های بازدید | سقفینو", robots: { index: false, follow: false } };

// Visit requests: incoming ones for my listings, and the ones I sent.
export default async function VisitsPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <main className="container flex max-w-xl flex-col gap-4 pb-16 pt-23.25">
        <h1 className="text-2xl font-bold text-gray-12">درخواست‌های بازدید</h1>
        <p className="text-gray-8">برای دیدن درخواست‌های بازدید ابتدا وارد سقفینو شوید.</p>
      </main>
    );
  }
  const { incoming, outgoing } = await listVisits(user.id);
  const pendingIncoming = incoming.filter((v) => v.status === "pending").length;

  return (
    <main className="container flex max-w-3xl flex-col gap-6 pb-16 pt-23.25">
      <h1 className="text-2xl font-bold text-gray-12">درخواست‌های بازدید</h1>
      <Tabs defaultValue="incoming" dir="rtl">
        <TabsList className="h-11 w-full sm:w-auto">
          <TabsTrigger value="incoming" className="gap-2">
            دریافتی
            {pendingIncoming > 0 && <span className="rounded-full bg-primary px-2 text-xs text-white">{toPersianDigits(pendingIncoming)}</span>}
          </TabsTrigger>
          <TabsTrigger value="outgoing">ارسالی</TabsTrigger>
        </TabsList>
        <TabsContent value="incoming" className="pt-4">
          <VisitList items={incoming} side="incoming" emptyText="هنوز درخواست بازدیدی برای آگهی‌های شما ثبت نشده است." />
        </TabsContent>
        <TabsContent value="outgoing" className="pt-4">
          <VisitList items={outgoing} side="outgoing" emptyText="هنوز درخواست بازدیدی نفرستاده‌اید. از صفحه‌ی هر آگهی می‌توانید درخواست دهید." />
        </TabsContent>
      </Tabs>
    </main>
  );
}
