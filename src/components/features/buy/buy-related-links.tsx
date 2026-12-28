import Link from "next/link";
import type { RelatedLink } from "@/lib/site/site-content-types";

// Related-search links from the database; wraps on small screens.
export default function BuyRelatedLinks({ links }: { links: RelatedLink[] }) {
  return (
    <section className="rounded-xl bg-gray-2 px-4 py-8 md:px-10 md:py-10">
      <h2 className="mb-6 text-right text-xl font-bold text-gray-12 md:text-[28px]">لینک های مرتبط</h2>
      <ul className="flex flex-wrap gap-x-4 gap-y-2">
        {links.map((link) => (
          <li key={link.id}>
            <Link href={link.path} className="rounded bg-white px-2 py-1 text-base text-gray-12 hover:text-primary md:text-xl">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
