"use client";

import { Controller } from "react-hook-form";
import SelectField from "@/components/features/shared/select-field";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { createCatalogRow, updateCatalogRow } from "@/lib/admin/actions";
import type { Resource, ResourceField } from "@/lib/admin/resources";
import { rowSchema } from "@/lib/admin/row-schema";
import ArticleBody from "@/components/features/news/article-body";

type Values = Record<string, string | number | boolean | undefined>;
type Props = { resource: Resource; mode: "create" } | { resource: Resource; mode: "edit"; id: number };
type Ctx = Props & { cities: { slug: string; name: string; province?: string }[]; defaults: Values };

const inputClass = "h-11 w-full rounded-lg border border-gray-5 bg-white px-3 text-sm text-gray-12 outline-none transition-colors focus:border-primary aria-invalid:border-shade-1";

// Reads one field through useWatch (safe with React Compiler) and shows its preview.
function MarkdownField({ control, name }: { control: Control<Values>; name: string }) {
  const value = useWatch({ control, name });
  return <MarkdownPreview source={String(value ?? "")} />;
}

// Live preview of a Markdown field, rendered with the same component as the public article page.
function MarkdownPreview({ source }: { source: string }) {
  return (
    <details className="rounded-lg border border-gray-4 bg-gray-1 p-4" open>
      <summary className="cursor-pointer text-sm font-medium text-gray-12">پیش‌نمایش</summary>
      <div className="mt-4">{source.trim() ? <ArticleBody markdown={source} /> : <p className="text-sm text-gray-8">متنی برای پیش‌نمایش وجود ندارد.</p>}</div>
    </details>
  );
}

// One form for create and edit: react-hook-form with the same zod schema the server uses.
export default function AdminForm(props: Ctx) {
  const { resource, mode, cities, defaults } = props;
  const router = useRouter();
  const form = useForm<Values>({ resolver: zodResolver(rowSchema(resource)) as never, defaultValues: defaults });
  const { register, handleSubmit, setError, control: formControl, formState: { errors, isSubmitting } } = form;

  const onSubmit = handleSubmit(async (values) => {
    const res = mode === "create" ? await createCatalogRow(resource.table, values) : await updateCatalogRow(resource.table, props.id, values);
    if (!res.ok) {
      setError("root", { message: res.error });
      return;
    }
    toast.success(mode === "create" ? `${resource.singular} ثبت شد` : "تغییرات ذخیره شد");
    router.push(`/admin/${resource.table}`);
    router.refresh();
  });

  const renderField = (field: ResourceField) => {
    const error = errors[field.key]?.message as string | undefined;
    const common = { id: field.key, "aria-invalid": Boolean(error), "aria-describedby": error ? `${field.key}-error` : field.hint ? `${field.key}-hint` : undefined };
    let control: React.ReactNode;
    if (field.type === "boolean") {
      return (
        <label key={field.key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-gray-4 px-4 text-sm text-gray-12">
          <input type="checkbox" className="size-4 accent-primary" {...register(field.key)} />
          {field.label}
        </label>
      );
    }
    if (field.type === "select") {
      control = (
        <Controller control={formControl} name={field.key} render={({ field: f }) => (
          <SelectField id={common.id} value={String(f.value ?? "")} onValueChange={f.onChange} invalid={Boolean(error)} options={(field.options ?? []).map((o) => ({ value: o.value, label: o.label }))} />
        )} />
      );
    } else if (field.type === "city") {
      control = (
        <Controller control={formControl} name={field.key} render={({ field: f }) => (
          <SelectField id={common.id} value={String(f.value ?? "")} onValueChange={f.onChange} invalid={Boolean(error)} options={[{ value: "", label: "انتخاب کنید" }, ...cities.map((c) => ({ value: c.slug, label: c.province ? `${c.name} - ${c.province}` : c.name }))]} />
        )} />
      );
    } else if (field.type === "textarea") {
      control = <textarea {...common} rows={field.markdown ? 14 : 4} className={`${inputClass} h-auto py-2.5 leading-7`} {...register(field.key)} />;
    } else {
      control = <input {...common} type={field.type === "number" ? "number" : "text"} inputMode={field.type === "number" ? "numeric" : undefined} className={inputClass} {...register(field.key)} />;
    }
    return (
      <div key={field.key} className="flex flex-col gap-1.5">
        <label htmlFor={field.key} className="text-sm font-medium text-gray-12">
          {field.label}
          {field.required && <span className="text-shade-1"> *</span>}
        </label>
        {control}
        {field.markdown && <MarkdownField control={formControl} name={field.key} />}
        {error ? (
          <p id={`${field.key}-error`} className="text-xs text-shade-1">{error}</p>
        ) : field.hint ? (
          <p id={`${field.key}-hint`} className="text-xs text-gray-8">{field.hint}</p>
        ) : null}
      </div>
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 rounded-xl border border-gray-4 bg-white p-4 shadow-border sm:p-6">
      <div className="grid gap-5 md:grid-cols-2">{resource.fields.map(renderField)}</div>
      {errors.root?.message && (
        <p role="alert" className="rounded-lg bg-tint-1 px-4 py-3 text-sm text-shade-1">{errors.root.message}</p>
      )}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <Link href={`/admin/${resource.table}`} className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-5 px-6 text-sm text-gray-12">
          انصراف
        </Link>
        <button type="submit" disabled={isSubmitting} className="h-11 rounded-lg bg-primary px-6 text-sm font-medium text-white transition-opacity disabled:opacity-60">
          {isSubmitting ? "در حال ذخیره..." : mode === "create" ? "ثبت" : "ذخیره تغییرات"}
        </button>
      </div>
    </form>
  );
}
