// Cache invalidation after admin writes. Public pages are statically generated (SSG) with ISR;
// marking the whole public layout stale makes the next request regenerate them with fresh data.
import { revalidatePath } from "next/cache";

export function revalidatePublicSite() {
  revalidatePath("/", "layout");
}
