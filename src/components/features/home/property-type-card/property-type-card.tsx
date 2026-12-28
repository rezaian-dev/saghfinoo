"use client";

import Image from "next/image";
import CountUp from "react-countup";
import { Card, CardContent } from "@/components/ui/card";

type HousingScoutBoxProps = {
  img: string;
  alt: string;
  price: number;
  caption: string;
};

// Persian digits and grouping for the count-up value.
const formatNumber = (num: number) => num.toLocaleString("fa-IR").replace(/٬/g, ".");

// Card whose count runs up once it scrolls into view.
export default function PropertyTypeCard({ img, alt, price, caption }: HousingScoutBoxProps) {
  return (
    <Card className="gap-0 overflow-hidden rounded-xl border-gray-4 py-0 shadow-border">
      <div className="relative h-[239px] w-full">
        <Image src={img} alt={alt} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
      </div>
      <CardContent className="flex flex-col items-center gap-1 px-4 py-6 text-center">
        <CountUp
          end={price}
          duration={2}
          enableScrollSpy
          scrollSpyOnce
          formattingFn={formatNumber}
          className="text-xl font-bold text-gray-12"
        />
        <span className="text-sm text-gray-11">{caption}</span>
      </CardContent>
    </Card>
  );
}
