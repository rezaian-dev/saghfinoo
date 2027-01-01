// Validation for saved searches and visit requests. Shared by server actions.
import { z } from "zod";
import { PROPERTY_TYPE_KEYS, TICKET_CATEGORIES, TICKET_STATUSES, VISIT_SLOTS } from "@/lib/user/alert-constants";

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

export const ticketCreateSchema = z.object({
  subject: z.string().trim().min(3, "موضوع را کامل بنویسید").max(120, "موضوع حداکثر ۱۲۰ کاراکتر است"),
  category: z.enum(Object.keys(TICKET_CATEGORIES) as [keyof typeof TICKET_CATEGORIES, ...(keyof typeof TICKET_CATEGORIES)[]], { message: "دسته‌بندی را انتخاب کنید" }),
  body: z.string().trim().min(10, "متن پیام حداقل ۱۰ کاراکتر است").max(2000, "متن پیام حداکثر ۲۰۰۰ کاراکتر است"),
});

export const ticketReplySchema = z.object({
  ticketId: z.string().regex(/^[a-f\d]{24}$/, "تیکت نامعتبر است"),
  body: z.string().trim().min(2, "متن پاسخ خالی است").max(2000, "متن پاسخ حداکثر ۲۰۰۰ کاراکتر است"),
});

export const ticketStatusSchema = z.object({
  ticketId: z.string().regex(/^[a-f\d]{24}$/, "تیکت نامعتبر است"),
  status: z.enum(TICKET_STATUSES),
});
