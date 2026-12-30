// Housing news for the home carousel. Server only: it reads MongoDB.
import { connectDB } from "./mongo";
import { NewsArticle } from "./models";
import { NEWS_SORT, PUBLISHED_NEWS } from "./news";

// Housing news for the home carousel (server-rendered, so no client fetch or stale cache).
export async function getHousingNews(limit = 100) {
  await connectDB();
  const items = await NewsArticle.find({ ...PUBLISHED_NEWS, category: "housing" }, { _id: 0, id: 1, slug: 1, title: 1, image: 1, alt: 1 })
    .sort(NEWS_SORT)
    .limit(limit)
    .lean();
  return JSON.parse(JSON.stringify(items)) as { id: number; slug?: string; title: string; image: string; alt: string }[];
}
