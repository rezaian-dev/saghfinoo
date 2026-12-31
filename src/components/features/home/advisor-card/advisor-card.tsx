import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";

type HousingSupportBoxProps = {
  img: string;
  alt: string;
  caption: string;
};

// Small support card: an illustration with a caption underneath.
export default function AdvisorCard({ img, alt, caption }: HousingSupportBoxProps) {
  return (
    <Card className="w-40 gap-0 rounded-xl border-gray-4 py-0 shadow-border md:w-45">
      <CardContent className="flex flex-col items-center gap-4 p-4">
        <div className="relative h-32 w-full overflow-hidden rounded-lg">
          <Image src={img} alt={alt} fill sizes="180px" className="object-cover" />
        </div>
        <p className="text-center text-sm leading-6 text-gray-12">{caption}</p>
      </CardContent>
    </Card>
  );
}
