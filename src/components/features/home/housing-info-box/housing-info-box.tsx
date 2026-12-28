"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { useAppStore } from "@/stores/app-store";
import { notifyError } from "@/lib/toast";

type HousingInfoBoxProps = {
  title: string;
  caption: string;
  img: string;
  alt: string;
  btnContent: string;
  link: string;
};

const REGISTER_LINK = "/register/1";

// Info card with an image, text and an action button.
// The register button requires a logged-in user.
export default function HousingInfoBox({ title, caption, img, alt, btnContent, link }: HousingInfoBoxProps) {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const isRegister = link === REGISTER_LINK;

  const handleRegister = () => {
    if (user) router.push(link);
    else notifyError("لطفاً ابتدا وارد حساب کاربری خود شوید!");
  };

  return (
    <Card className="gap-4 rounded-xl border-gray-4 py-0 shadow-border">
      <div className="relative h-[145px] w-full overflow-hidden rounded-t-xl">
        <Image src={img} alt={alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 px-4">
        <h5 className="text-lg font-bold text-gray-12">{title}</h5>
        <p className="text-sm leading-6 text-gray-11">{caption}</p>
      </CardContent>

      <CardFooter className="px-4 pb-4">
        {isRegister ? (
          <Button className="w-full rounded-lg bg-primary text-white hover:bg-shade-3" onClick={handleRegister}>
            {btnContent}
          </Button>
        ) : (
          <Button asChild className="w-full rounded-lg bg-primary text-white hover:bg-shade-3">
            <Link href={link}>{btnContent}</Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
