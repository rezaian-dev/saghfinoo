"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { deleteCatalogRow } from "@/lib/admin/actions";
import type { Table } from "@/lib/admin/resources";

// Delete with a confirmation dialog; the result is shown as a toast.
export default function DeleteRowButton({ table, id, label }: { table: Table; id: number; label: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const confirm = () => {
    startTransition(async () => {
      const res = await deleteCatalogRow({ table, id });
      if (res.ok) {
        toast.success("ردیف حذف شد");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <button type="button" aria-label={`حذف ${label}`} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-shade-1/40 px-3 text-xs text-shade-1 transition-colors hover:bg-tint-1">
          <Trash2 className="size-3.5" aria-hidden /> حذف
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent dir="rtl" className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>حذف این ردیف؟</AlertDialogTitle>
          <AlertDialogDescription>«{label}» برای همیشه حذف می‌شود. این کار قابل بازگشت نیست.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>انصراف</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              confirm();
            }}
            disabled={pending}
            className="bg-shade-1 text-white hover:bg-shade-2"
          >
            {pending ? "در حال حذف..." : "حذف"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
