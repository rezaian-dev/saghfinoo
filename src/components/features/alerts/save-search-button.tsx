"use client";

// Saves the current buy/rent filter as an alert. Guests get a prompt to sign in.
import { useTransition } from "react";
import { BellPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSavedSearch } from "@/lib/user/alert-actions";
import { notifyError, notifySuccess } from "@/lib/toast";

export default function SaveSearchButton({ transactionType, city, propertyType }: { transactionType: "buy" | "rent"; city: string; propertyType?: string }) {
  const [pending, start] = useTransition();

  const onClick = () =>
    start(async () => {
      const res = await createSavedSearch({ transactionType, city, propertyType });
      if (!res.ok) {
        notifyError(res.error);
        return;
      }
      notifySuccess("جستجو ذخیره شد؛ با آگهی تازه‌ی مطابق خبرتان می‌کنیم");
    });

  return (
    <Button type="button" variant="outline" disabled={pending} onClick={onClick} className="h-11 gap-2 rounded-lg bg-white px-4 text-sm">
      <BellPlus className="size-4" aria-hidden />
      ذخیره این جستجو
    </Button>
  );
}
