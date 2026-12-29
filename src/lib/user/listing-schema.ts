// Ad registration rules, shared by the form (client) and the server action.
import { z } from "zod";

export const listingSchema = z
  .object({
    transactionType: z.enum(["buy", "rent"], { message: "نوع معامله را انتخاب کنید" }),
    propertyType: z.enum(["farm", "villa", "office", "store"], { message: "نوع ملک را انتخاب کنید" }),
    city: z.string().min(1, "شهر را انتخاب کنید"),
    address: z.string().trim().min(5, "نشانی را کامل وارد کنید").max(200),
    size: z.coerce.number({ message: "متراژ باید عدد باشد" }).int().min(10, "متراژ حداقل ۱۰ متر").max(10000),
    bedrooms: z.coerce.number({ message: "تعداد اتاق باید عدد باشد" }).int().min(0).max(20),
    amount: z.coerce.number({ message: "مبلغ باید عدد باشد" }).int().positive("مبلغ باید بیشتر از صفر باشد"),
  });

export type ListingInput = z.infer<typeof listingSchema>;
