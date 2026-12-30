// Auth API calls for E2E setup. Waits and retries on 429 (Better Auth rate limit), as a real client would.
import type { APIRequestContext, APIResponse } from "@playwright/test";

export async function authPost(request: APIRequestContext, url: string, data: unknown, origin: string): Promise<APIResponse> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await request.post(url, { headers: { origin, "content-type": "application/json" }, data });
    if (res.status() !== 429) return res;
    const retryAfter = Number(res.headers()["x-retry-after"] ?? res.headers()["retry-after"] ?? 10);
    await new Promise((resolve) => setTimeout(resolve, Math.min(Math.max(retryAfter, 1), 30) * 1000));
  }
  throw new Error("auth request still rate limited after retries");
}
