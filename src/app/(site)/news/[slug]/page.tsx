import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import ArticleBody from "@/components/features/news/article-body";
import JsonLd from "@/components/seo/json-ld";
import { connectDB } from "@/lib/db/mongo";
import { NewsArticle } from "@/lib/db/models";
import { NEWS_CATEGORIES, PUBLISHED_NEWS } from "@/lib/db/news";
import { formatPersianDate, toPersianDigits } from "@/lib/format";
import { absoluteUrl, SITE_NAME } from "@/lib/seo/site";
import { newsPath, newsSlug, parseIdParam } from "@/lib/seo/paths";

type Params = Promise<{ slug: string }>;
type Article = {
  id: number;
  slug?: string;
  title: string;
  category: string;
  image: string;
  alt?: string;
  description?: string;
  body?: string;
  readingTime?: string;
  publishedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
};

// Published article by the numeric id in the URL; drafts and unknown ids return null (404).
async function loadArticle(param: string): Promise<Article | null> {
  const parsed = parseIdParam(param);
  if (!parsed) return null;
  await connectDB();
  return (await NewsArticle.findOne({ id: parsed.id, ...PUBLISHED_NEWS }, { _id: 0, __v: 0 }).lean()) as unknown as Article | null;
}

const imageSrcOf = (image: string) => (image.startsWith("/") || image.startsWith("http") ? image : `/${image}`);

// First ~160 characters of the body without Markdown symbols, for meta descriptions.
const plainExcerpt = (markdown?: string) =>
  (markdown ?? "").replace(/[#*_>`\-\[\]()]/g, "").replace(/\s+/g, " ").trim().slice(0, 160);

// SSG: every published article is built at build time; new ones are generated on first request (dynamicParams).
export const revalidate = 300;

export async function generateStaticParams() {
  await connectDB();
  const items = (await NewsArticle.find(PUBLISHED_NEWS, { _id: 0, id: 1, slug: 1 }).lean()) as unknown as { id: number; slug?: string }[];
  return items.map((item) => ({ slug: newsSlug(item) }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const article = await loadArticle((await params).slug);
  if (!article) return { title: "خبر یافت نشد | سقفینو", robots: { index: false } };
  const description = article.description || plainExcerpt(article.body) || article.title;
  const url = newsPath(article);
  return {
    title: `${article.title} | سقفینو`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: article.title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "fa_IR",
      images: [absoluteUrl(imageSrcOf(article.image))],
      publishedTime: article.publishedAt ? new Date(article.publishedAt).toISOString() : undefined,
    },
  };
}

// News article: header, cover, summary and the Markdown body.
export default async function NewsArticlePage({ params }: { params: Params }) {
  const param = (await params).slug;
  const article = await loadArticle(param);
  if (!article) {
    // Old links use the bare slug (no id prefix): redirect them to the canonical URL.
    await connectDB();
    const bySlug = (await NewsArticle.findOne({ slug: param, ...PUBLISHED_NEWS }, { _id: 0, id: 1, slug: 1 }).lean()) as unknown as { id: number; slug?: string } | null;
    if (bySlug) permanentRedirect(newsPath(bySlug));
    notFound();
  }
  // Old or partial URLs (e.g. /news/1) permanently redirect to the canonical slug.
  if (param !== newsSlug(article)) permanentRedirect(newsPath(article));
  const category = NEWS_CATEGORIES.find((c) => c.value === article.category)?.label;
  const date = formatPersianDate(article.publishedAt ?? article.createdAt);
  const src = article.image.startsWith("/") || article.image.startsWith("http") ? article.image : `/${article.image}`;

  const published = article.publishedAt ?? article.createdAt;
  const description = article.description || plainExcerpt(article.body) || article.title;
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: article.title,
      description,
      image: [absoluteUrl(imageSrcOf(article.image))],
      datePublished: published ? new Date(published).toISOString() : undefined,
      dateModified: article.updatedAt ? new Date(article.updatedAt).toISOString() : undefined,
      mainEntityOfPage: absoluteUrl(newsPath(article)),
      publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absoluteUrl("/images/logos/logo.png") } },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "اخبار", item: absoluteUrl("/news") },
        { "@type": "ListItem", position: 3, name: article.title, item: absoluteUrl(newsPath(article)) },
      ],
    },
  ];

  return (
    <main className="container pb-16 pt-23.25">
      {structured.map((data, i) => <JsonLd key={i} data={data} />)}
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
