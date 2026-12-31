import Link from "next/link";
import type { RelatedLink } from "@/lib/site/site-content-types";

// Related-search links from the database; wraps on small screens.
export default function BuyRelatedLinks({ links }: { links: RelatedLink[] }) {
  return (
    <section className="rounded-xl bg-gray-2 px-4 py-8 md:px-10">
      <h2 className="mb-4 text-right text-xl font-bold text-gray-12 md:text-[28px]">لینک های مرتبط</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        {links.map((link) => (
          <li key={link.id}>
            <Link href={link.path} className="inline-flex rounded-lg border border-gray-4 bg-white px-3 py-1.5 text-sm text-gray-12 transition-colors hover:border-primary hover:bg-primary hover:text-white md:text-base">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
