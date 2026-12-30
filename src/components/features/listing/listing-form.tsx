"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import QualityChecklist from "@/components/features/listing/quality-checklist";
import { createUserListing } from "@/lib/user/listing-actions";
import { listingSchema, type ListingInput } from "@/lib/user/listing-schema";
import { scoreListing } from "@/lib/listing/quality";

// Map loads only in the browser, after the form is visible.
const LocationPicker = dynamic(() => import("@/components/features/listing/location-picker"), {
  ssr: false,
  loading: () => <div className="h-80 w-full animate-pulse rounded-xl bg-gray-2" aria-hidden />,
});

const inputClass = "h-11 w-full rounded-lg border border-gray-5 bg-white px-3 text-sm text-gray-12 outline-none focus:border-primary aria-invalid:border-shade-1";
const PROPERTY = [{ value: "farm", label: "آپارتمان" }, { value: "villa", label: "ویلا" }, { value: "office", label: "دفتر کار" }, { value: "store", label: "مغازه" }];

// Ad registration form with the same rules as the server action. Quality updates while typing.
export default function ListingForm({ cities }: { cities: { slug: string; name: string; province?: string }[] }) {
  const router = useRouter();
  const { register, handleSubmit, setError, setValue, control, formState: { errors, isSubmitting } } = useForm<ListingInput>({
    resolver: zodResolver(listingSchema) as never,
    defaultValues: { transactionType: "buy", propertyType: "farm", city: "tehran", bedrooms: 1 } as never,
  });
  const watched = useWatch({ control });
  const isRent = watched.transactionType === "rent";
  const quality = scoreListing({
    address: watched.address,
    size: Number(watched.size) || undefined,
    bedrooms: (watched.bedrooms as unknown) === undefined || (watched.bedrooms as unknown) === "" ? undefined : Number(watched.bedrooms),
    amount: Number(watched.amount) || undefined,
    description: watched.description,
    lat: typeof watched.lat === "number" ? watched.lat : null,
    lng: typeof watched.lng === "number" ? watched.lng : null,
  });

  const onSubmit = handleSubmit(async (values) => {
    const res = await createUserListing(values);
    if (!res.ok) {
      setError("root", { message: res.error });
      return;
    }
    toast.success("آگهی شما ثبت شد");
    router.push("/profile/my-ads");
  });

  const pin = typeof watched.lat === "number" && typeof watched.lng === "number" ? { lat: watched.lat, lng: watched.lng } : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-xl border border-gray-4 bg-white p-5 shadow-border sm:p-6 md:grid-cols-2">
      <label className="grid gap-1.5 text-sm text-gray-12">نوع معامله
        <select className={inputClass} {...register("transactionType")}><option value="buy">فروش</option><option value="rent">اجاره</option></select>
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12">نوع ملک
        <select className={inputClass} {...register("propertyType")}>{PROPERTY.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}</select>
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12">شهر
        <select className={inputClass} aria-invalid={Boolean(errors.city)} {...register("city")}>
          {cities.map((c) => <option key={c.slug} value={c.slug}>{c.province ? `${c.name} - ${c.province}` : c.name}</option>)}
        </select>
        {errors.city && <span className="text-xs text-shade-1">{errors.city.message}</span>}
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12">نشانی
        <input className={inputClass} aria-invalid={Boolean(errors.address)} {...register("address")} />
        {errors.address && <span className="text-xs text-shade-1">{errors.address.message}</span>}
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12">متراژ (متر)
        <input inputMode="numeric" className={inputClass} aria-invalid={Boolean(errors.size)} {...register("size")} />
        {errors.size && <span className="text-xs text-shade-1">{errors.size.message}</span>}
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12">تعداد اتاق
        <input inputMode="numeric" className={inputClass} aria-invalid={Boolean(errors.bedrooms)} {...register("bedrooms")} />
        {errors.bedrooms && <span className="text-xs text-shade-1">{errors.bedrooms.message}</span>}
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12 md:col-span-2">{isRent ? "اجاره ماهانه (تومان)" : "قیمت کل (تومان)"}
        <input inputMode="numeric" className={inputClass} aria-invalid={Boolean(errors.amount)} {...register("amount")} />
        {errors.amount && <span className="text-xs text-shade-1">{errors.amount.message}</span>}
      </label>
      <label className="grid gap-1.5 text-sm text-gray-12 md:col-span-2">توضیحات
        <textarea rows={4} className="w-full rounded-lg border border-gray-5 bg-white p-3 text-sm text-gray-12 outline-none focus:border-primary" aria-invalid={Boolean(errors.description)} {...register("description")} />
        {errors.description && <span className="text-xs text-shade-1">{errors.description.message}</span>}
      </label>
      <div className="grid gap-1.5 text-sm text-gray-12 md:col-span-2">
        <span>موقعیت روی نقشه</span>
        <LocationPicker value={pin} onChange={(p) => { setValue("lat", p.lat as never, { shouldValidate: true }); setValue("lng", p.lng as never, { shouldValidate: true }); }} />
        {errors.lat && <span className="text-xs text-shade-1">{errors.lat.message}</span>}
      </div>
      <QualityChecklist quality={quality} />
      {errors.root?.message && <p role="alert" className="rounded-lg bg-tint-1 px-4 py-3 text-sm text-shade-1 md:col-span-2">{errors.root.message}</p>}
      <button type="submit" disabled={isSubmitting} className="h-11 rounded-lg bg-primary text-sm font-medium text-white disabled:opacity-60 md:col-span-2">
        {isSubmitting ? "در حال ثبت..." : "ثبت آگهی"}
      </button>
    </form>
  );
}
