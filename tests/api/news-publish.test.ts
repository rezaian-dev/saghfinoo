// Publishing rules over HTTP: drafts are hidden from the API and the public page; published articles appear.
// Inserts its own draft and removes it afterwards. Needs the app running (BASE_URL) and .env.local.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const TITLE = `تست پیش‌نویس ${Date.now()}`;
let draftId = 0;

before(async () => {
  await connectDB();
  const db = mongoose.connection.db!;
  const last = await db.collection("news_articles").find({}, { projection: { id: 1 } }).sort({ id: -1 }).limit(1).toArray();
  draftId = (last[0]?.id as number ?? 0) + 1000;
  await db.collection("news_articles").insertOne({
    id: draftId, title: TITLE, category: "housing", image: "images/news/housing-news-4.webp", status: "draft",
    body: "# تیتر تست\n\nمتن پیش‌نویس", isSample: false, createdAt: new Date(), updatedAt: new Date(),
  });
});

after(async () => {
  await connectDB();
  await mongoose.connection.db!.collection("news_articles").deleteOne({ id: draftId });
  await mongoose.disconnect();
});

const setStatus = async (status: "draft" | "published") => {
  await connectDB();
  await mongoose.connection.db!.collection("news_articles").updateOne({ id: draftId }, { $set: { status } });
};

test("a draft is not in the public news list", async () => {
  const res = await fetch(`${BASE}/api/news?limit=100`);
  const body = await res.json() as { items: { title: string }[] };
  assert.equal(body.items.some((i) => i.title === TITLE), false);
});

test("a draft returns 404 from the API and from the public article page", async () => {
  assert.equal((await fetch(`${BASE}/api/news/${draftId}`)).status, 404);
  assert.equal((await fetch(`${BASE}/news/${draftId}`)).status, 404);
});

test("publishing makes the article visible in the API and on its page", async () => {
  await setStatus("published");
  const api = await fetch(`${BASE}/api/news/${draftId}`);
  assert.equal(api.status, 200);
  assert.equal(((await api.json()) as { item: { title: string } }).item.title, TITLE);
  const page = await (await fetch(`${BASE}/news/${draftId}`)).text();
  assert.ok(page.includes(TITLE), "title rendered");
  assert.ok(page.includes("<h2"), "markdown heading rendered as h2");
  await setStatus("draft");
  assert.equal((await fetch(`${BASE}/api/news/${draftId}`)).status, 404);
});

test("article markdown does not render raw HTML from the body", async () => {
  await connectDB();
  await mongoose.connection.db!.collection("news_articles").updateOne(
    { id: draftId },
    { $set: { status: "published", body: "متن امن <script>window.__xss=1</script>\n\n[بد](javascript:alert(1))" } },
  );
  const page = await (await fetch(`${BASE}/news/${draftId}`)).text();
  assert.equal(page.includes("<script>window.__xss"), false, "script tag is not rendered");
  assert.equal(page.includes('href="javascript:'), false, "unsafe link dropped");
  await setStatus("draft");
});

test("news list filters by category and rejects unknown categories gracefully", async () => {
  const res = await fetch(`${BASE}/api/news?category=housing&limit=100`);
  const body = await res.json() as { items: { category: string }[] };
  assert.ok(body.items.every((i) => i.category === "housing"));
  const page = await fetch(`${BASE}/news?category=unknown`);
  assert.equal(page.status, 200);
});
