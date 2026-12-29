import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleBody from "@/components/features/news/article-body";
import { connectDB } from "@/lib/db/mongo";
import { NewsArticle } from "@/lib/db/models";
import { NEWS_CATEGORIES, PUBLISHED_NEWS } from "@/lib/db/news";
import { formatPersianDate, toPersianDigits } from "@/lib/format";

type Params = Promise<{ id: string }>;
type Article = {
  id: number;
  title: string;
  category: string;
  image: string;
  alt?: string;
  description?: string;
  body?: string;
  readingTime?: string;
  publishedAt?: Date;
  createdAt?: Date;
};

// Published article by numeric id; drafts and unknown ids return null (404).
async function loadArticle(rawId: string): Promise<Article | null> {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return null;
  await connectDB();
  return (await NewsArticle.findOne({ id, ...PUBLISHED_NEWS }, { _id: 0, __v: 0 }).lean()) as unknown as Article | null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const article = await loadArticle((await params).id);
  return { title: article ? `${article.title} | سقفینو` : "خبر یافت نشد | سقفینو", description: article?.description };
}

// News article: header, cover, summary and the Markdown body.
export default async function NewsArticlePage({ params }: { params: Params }) {
  const article = await loadArticle((await params).id);
  if (!article) notFound();
  const category = NEWS_CATEGORIES.find((c) => c.value === article.category)?.label;
  const date = formatPersianDate(article.publishedAt ?? article.createdAt);
  const src = article.image.startsWith("/") || article.image.startsWith("http") ? article.image : `/${article.image}`;

  return (
    <main className="container pb-16 pt-[93px]">
      <article className="mx-auto flex max-w-3xl flex-col gap-6">
        <nav aria-label="مسیر صفحه" className="flex flex-wrap items-center gap-2 text-sm text-gray-8">
          <Link href="/news" className="hover:text-primary">اخبار</Link>
          {category && <><span aria-hidden>/</span><Link href={`/news?category=${article.category}`} className="hover:text-primary">{category}</Link></>}
        </nav>
        <header className="flex flex-col gap-3">
          <h1 className="text-2xl font-bold leading-10 text-gray-12 md:text-[32px]">{article.title}</h1>
          <p className="flex flex-wrap gap-2 text-sm text-gray-8">
            {date && <time dateTime={new Date(article.publishedAt ?? article.createdAt ?? 0).toISOString()}>{date}</time>}
            {article.readingTime && <span>· {article.readingTime}</span>}
          </p>
        </header>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-gray-2">
          <Image src={src} alt={article.alt ?? article.title} fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
        {article.description && <p className="text-lg leading-8 text-gray-8">{article.description}</p>}
        <ArticleBody markdown={article.body || article.description || ""} />
        <p className="pt-4 text-xs text-gray-7">شماره خبر: {toPersianDigits(article.id)}</p>
      </article>
    </main>
  );
}
