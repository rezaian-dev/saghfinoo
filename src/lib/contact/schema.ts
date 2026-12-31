// Contact form rules, shared by the form (client) and the server action.
import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "نام را وارد کنید").max(60),
  phone: z.string().trim().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
  message: z.string().trim().min(10, "متن پیام حداقل ۱۰ حرف باشد").max(1000),
  // Set when the message is sent from an office page.
  officeId: z.number().int().positive().optional(),
  officeName: z.string().trim().max(120).optional(),
});
