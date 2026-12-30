// Ad registration rules, shared by the form (client) and the server action.
import { z } from "zod";
import { isIranCoordinate } from "@/lib/geo/bbox";

// Optional number: empty input becomes undefined instead of 0.
const optionalNumber = z.preprocess((v) => (v === "" || v === null || v === undefined ? undefined : Number(v)), z.number().finite().optional());

export const listingSchema = z
  .object({
    transactionType: z.enum(["buy", "rent"], { message: "نوع معامله را انتخاب کنید" }),
    propertyType: z.enum(["farm", "villa", "office", "store"], { message: "نوع ملک را انتخاب کنید" }),
    city: z.string().min(1, "شهر را انتخاب کنید"),
    address: z.string().trim().min(5, "نشانی را کامل وارد کنید").max(200),
    size: z.coerce.number({ message: "متراژ باید عدد باشد" }).int().min(10, "متراژ حداقل ۱۰ متر").max(10000),
    bedrooms: z.coerce.number({ message: "تعداد اتاق باید عدد باشد" }).int().min(0).max(20),
    amount: z.coerce.number({ message: "مبلغ باید عدد باشد" }).int().positive("مبلغ باید بیشتر از صفر باشد"),
    description: z.string().trim().max(2000, "توضیحات حداکثر ۲۰۰۰ نویسه است").optional(),
    lat: optionalNumber,
    lng: optionalNumber,
  })
  .superRefine((v, ctx) => {
    // A pin needs both coordinates, and both must be inside Iran.
    if ((v.lat === undefined) !== (v.lng === undefined)) {
      ctx.addIssue({ code: "custom", path: ["lat"], message: "موقعیت را کامل روی نقشه انتخاب کنید" });
    } else if (v.lat !== undefined && v.lng !== undefined && !isIranCoordinate(v.lat, v.lng)) {
      ctx.addIssue({ code: "custom", path: ["lat"], message: "موقعیت روی نقشه باید داخل ایران باشد" });
    }
  });

export type ListingInput = z.infer<typeof listingSchema>;
