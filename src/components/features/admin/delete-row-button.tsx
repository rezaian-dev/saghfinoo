"use client";

import { useState, useTransition } from "react";
import { deleteCatalogRow } from "@/lib/admin/actions";

// Delete with a confirmation step; reports errors inline.
export default function DeleteRowButton({ table, id }: { table: string; id: number }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onDelete = () => {
    if (!window.confirm("این ردیف حذف شود؟")) return;
    startTransition(async () => {
      const res = await deleteCatalogRow({ table, id });
      setError(res.ok ? null : res.error);
    });
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button type="button" onClick={onDelete} disabled={pending} className="rounded-md border border-shade-1 px-2 py-1 text-xs text-shade-1 disabled:opacity-50">
        حذف
      </button>
      {error && <span role="alert" className="text-xs text-shade-1">{error}</span>}
    </div>
  );
}
