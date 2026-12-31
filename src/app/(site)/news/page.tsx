import type { Metadata } from "next";
import Link from "next/link";
import NewsCard from "@/components/features/home/news-card/news-card";
import { connectDB } from "@/lib/db/mongo";
import { NewsArticle } from "@/lib/db/models";
import { NEWS_CATEGORIES, NEWS_SORT, PUBLISHED_NEWS } from "@/lib/db/news";
import { newsPath } from "@/lib/seo/paths";
import { toPersianDigits } from "@/lib/format";
import Breadcrumb from "@/components/features/shared/breadcrumb";

export const metadata: Metadata = { title: "اخبار بازار مسکن | سقفینو", description: "آخرین اخبار مسکن، ساخت‌وساز و اجاره در سقفینو؛ تحلیل بازار و قیمت‌ها.", alternates: { canonical: "/news" } };

const PAGE_SIZE = 12;
type SearchParams = Promise<{ category?: string; page?: string }>;
type ListItem = { id: number; slug?: string; title: string; image: string; alt?: string };

// News list: published articles only, newest first, filtered by category and paged.
export default async function NewsPage({ searchParams }: { searchParams: SearchParams }) {
  const { category, page } = await searchParams;
  const active = NEWS_CATEGORIES.find((c) => c.value === category);
  const pageNumber = Math.max(1, Math.min(Number(page) || 1, 10_000));
  const filter = { ...PUBLISHED_NEWS, ...(active ? { category: active.value } : {}) };

  await connectDB();
  const [items, total] = await Promise.all([
    NewsArticle.find(filter, { _id: 0, __v: 0 }).sort(NEWS_SORT).skip((pageNumber - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean() as unknown as Promise<ListItem[]>,
    NewsArticle.countDocuments(filter),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const linkFor = (params: { category?: string; page?: number }) => {
    const qs = new URLSearchParams();
    if (params.category) qs.set("category", params.category);
    if (params.page && params.page > 1) qs.set("page", String(params.page));
    const query = qs.toString();
    return query ? `/news?${query}` : "/news";
  };

  return (
    <main className="container flex flex-col gap-8 pb-16 pt-23.25">
      <Breadcrumb items={[{ label: "اخبار روز املاک" }]} />
      <div>
        <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">اخبار</h1>
        <p className="mt-1 text-sm text-primary">{toPersianDigits(total)} خبر</p>
      </div>

      <nav aria-label="دسته‌بندی اخبار" className="flex flex-wrap gap-2">
        {[{ value: "", label: "همه" }, ...NEWS_CATEGORIES].map((c) => {
          const current = (c.value || undefined) === active?.value;
          return (
            <Link
              key={c.value || "all"}
              href={linkFor({ category: c.value || undefined })}
              aria-current={current ? "page" : undefined}
              className={`flex h-10 items-center rounded-lg border px-4 text-sm transition-colors ${current ? "border-primary bg-primary text-white" : "border-gray-4 bg-white text-gray-12 hover:border-primary hover:text-primary"}`}
            >
              {c.label}
            </Link>
          );
        })}
      </nav>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => (
            <NewsCard key={item.id} caption={item.title} img={item.image} alt={item.alt ?? item.title} link={newsPath(item)} />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-gray-8">خبری در این دسته منتشر نشده است.</p>
      )}

      {pages > 1 && (
        <nav aria-label="صفحه‌بندی اخبار" className="flex items-center justify-center gap-3 text-sm">
          {pageNumber > 1 ? (
            <Link href={linkFor({ category: active?.value, page: pageNumber - 1 })} className="rounded-lg border border-gray-4 px-4 py-2 text-gray-12 hover:border-primary">قبلی</Link>
          ) : (
            <span className="rounded-lg border border-gray-4 px-4 py-2 text-gray-7">قبلی</span>
          )}
          <span className="text-gray-8">صفحه {toPersianDigits(pageNumber)} از {toPersianDigits(pages)}</span>
          {pageNumber < pages ? (
            <Link href={linkFor({ category: active?.value, page: pageNumber + 1 })} className="rounded-lg border border-gray-4 px-4 py-2 text-gray-12 hover:border-primary">بعدی</Link>
          ) : (
            <span className="rounded-lg border border-gray-4 px-4 py-2 text-gray-7">بعدی</span>
          )}
        </nav>
      )}
    </main>
  );
}
