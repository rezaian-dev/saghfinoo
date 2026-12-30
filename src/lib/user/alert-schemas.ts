// Validation for saved searches and visit requests. Shared by server actions.
import { z } from "zod";
import { PROPERTY_TYPE_KEYS, VISIT_SLOTS } from "@/lib/user/alert-constants";

export const savedSearchSchema = z.object({
  transactionType: z.enum(["buy", "rent"], { message: "نوع معامله نامعتبر است" }),
  city: z.string().min(1, "شهر را انتخاب کنید").max(60),
  propertyType: z.enum(PROPERTY_TYPE_KEYS).optional(),
});

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

export const visitRequestSchema = z.object({
  listingId: z.number().int().positive("آگهی نامعتبر است"),
  date: z.string().regex(DATE_KEY, "روز بازدید نامعتبر است"),
  slot: z.enum(Object.keys(VISIT_SLOTS) as [keyof typeof VISIT_SLOTS, ...(keyof typeof VISIT_SLOTS)[]], { message: "بازه زمانی را انتخاب کنید" }),
  note: z.string().max(300, "یادداشت حداکثر ۳۰۰ کاراکتر است").optional(),
});
