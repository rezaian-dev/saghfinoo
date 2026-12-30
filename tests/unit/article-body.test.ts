// Article bodies are Markdown without raw HTML: scripts and unsafe links never reach the page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ArticleBody from "@/components/features/news/article-body";

const render = (markdown: string) => renderToStaticMarkup(createElement(ArticleBody, { markdown }));

test("markdown headings render as h2", () => {
  assert.ok(render("# تیتر تست\n\nمتن").includes("<h2"));
});

test("raw script tags are not rendered", () => {
  const html = render("متن امن <script>window.__xss=1</script>");
  assert.equal(html.includes("<script>window.__xss"), false);
});

test("unsafe javascript links are dropped", () => {
  const html = render("[بد](javascript:alert(1))");
  assert.equal(html.includes('href="javascript:'), false);
});
