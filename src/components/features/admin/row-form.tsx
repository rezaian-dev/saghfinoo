"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { updateCatalogRow } from "@/lib/admin/actions";
import type { Resource } from "@/lib/admin/resources";

type Props = { resource: Resource; id: number; defaults: Record<string, string | number | undefined> };

// Edit form for one row. Validation runs on the server; errors and success are shown inline.
export default function RowForm({ resource, id, defaults }: Props) {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const values: Record<string, string | number | undefined> = {};
    for (const field of resource.fields) {
      const raw = String(data[field.key] ?? "");
      values[field.key] = field.type === "number" ? (raw === "" ? undefined : Number(raw)) : raw;
    }
    startTransition(async () => {
      const res = await updateCatalogRow(resource.table, id, values);
      setMessage(res.ok ? { ok: true, text: "تغییرات ذخیره شد" } : { ok: false, text: res.error });
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border border-gray-4 bg-white p-6 shadow-border">
      <div className="grid gap-5 md:grid-cols-2">
        {resource.fields.map((field) => (
          <label key={field.key} className="flex flex-col gap-2 text-sm text-gray-12">
            <span className="font-medium">
              {field.label}
              {field.required && <span className="text-shade-1"> *</span>}
            </span>
            <input
              name={field.key}
              type={field.type === "number" ? "number" : "text"}
              defaultValue={defaults[field.key] ?? ""}
              required={field.required}
              className="h-11 rounded-lg border border-gray-5 bg-white px-3 outline-none focus:border-primary"
            />
          </label>
        ))}
      </div>
      {message && (
        <p role="status" className={message.ok ? "text-sm font-medium text-gray-12" : "text-sm text-shade-1"}>
          {message.text}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="h-11 rounded-lg bg-primary px-6 font-medium text-white disabled:opacity-60">
          ذخیره تغییرات
        </button>
        <Link href={`/admin/${resource.table}`} className="h-11 content-center rounded-lg border border-gray-5 px-6 text-gray-12">
          انصراف
        </Link>
      </div>
    </form>
  );
}
