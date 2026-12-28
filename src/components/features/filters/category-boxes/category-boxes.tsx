"use client";

import { memo, useState } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import Link from "next/link";

// Items without a destination render as a plain anchor, as in the legacy app.
type CategoryItem = { id: number | string; content: string; link?: string };

type CategoryBoxesProps = {
  title: string;
  items: CategoryItem[];
};

// Category list with a toggle that expands or collapses the items.
const CategoryBoxes = memo(({ title, items }: CategoryBoxesProps) => {
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="category-boxes">
      <div className={clsx("category-boxes__content", { "h-[87px]": showMore })}>
        <span className="category-boxes__title">{title}</span>
        <ul className="category-boxes__list">
          {items.map(({ id, content, link }) => (
            link ? (
              <Link href={link} key={id} className="category-boxes__list-item">
                {content}
              </Link>
            ) : (
              <a key={id} className="category-boxes__list-item">
                {content}
              </a>
            )
          ))}
        </ul>
      </div>

      <span className="category-boxes__toggle" onClick={() => setShowMore((prev) => !prev)}>
        {showMore ? "مشاهده کمتر" : "مشاهده بیشتر"}
        <ChevronDown
          className={clsx("category-boxes__toggle-icon", { "rotate-180": showMore })}
          size="20"
          color="#871212"
        />
      </span>
    </div>
  );
});

CategoryBoxes.displayName = "CategoryBoxes";

export default CategoryBoxes;
