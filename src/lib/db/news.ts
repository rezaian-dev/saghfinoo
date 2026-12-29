// Published news rules, shared by the public API and the news pages. Drafts never leave the server.
export const PUBLISHED_NEWS = { status: { $ne: "draft" } } as const;

// Newest published first; records without a publish date sort last.
export const NEWS_SORT = { publishedAt: -1, id: -1 } as const;

// Categories shown on the news page and in the admin form.
export const NEWS_CATEGORIES = [
  { value: "housing", label: "مسکن" },
  { value: "construction", label: "ساخت‌وساز" },
  { value: "rental", label: "اجاره" },
] as const;
