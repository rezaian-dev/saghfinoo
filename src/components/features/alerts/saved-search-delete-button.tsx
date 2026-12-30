"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteSavedSearch } from "@/lib/user/alert-actions";
import { notifyError } from "@/lib/toast";

export default function SavedSearchDeleteButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={pending}
      className="text-gray-8 hover:text-destructive"
      onClick={() =>
        start(async () => {
          const res = await deleteSavedSearch(id);
          if (!res.ok) notifyError(res.error);
        })
      }
    >
      حذف
    </Button>
  );
}
