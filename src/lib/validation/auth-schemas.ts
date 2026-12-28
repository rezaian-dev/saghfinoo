import { z } from "zod";

// Iranian mobile number: 09xxxxxxxxx, +989xxxxxxxxx or 989xxxxxxxxx.
const IRAN_MOBILE = /^(09|\+989|989)[0-9]{9}$/;
// Persian letters and spaces only.
const PERSIAN_TEXT = /^[\u0600-\u06FF\s]+$/;


// Registration form: name, last name, mobile and password.
export const registrationSchema = z.object({
  firstName: z
    .string()
    .min(1, "*نام الزامی است")
    .regex(PERSIAN_TEXT, "*لطفاً فقط حروف فارسی وارد کنید")
    .refine((v) => !v.startsWith(" "), "*نام نمی‌تواند با فاصله شروع شود"),
  lastName: z
    .string()
    .min(1, "*نام خانوادگی الزامی است")
    .regex(PERSIAN_TEXT, "*لطفاً فقط حروف فارسی وارد کنید")
    .refine((v) => !v.startsWith(" "), "*نام خانوادگی نمی‌تواند با فاصله شروع شود"),
  mobile: z
    .string()
    .min(1, "*شماره موبایل الزامی است")
    .regex(IRAN_MOBILE, "*شماره موبایل معتبر نیست"),
  password: z
    .string()
    .min(1, "*رمز عبور الزامی است")
    .min(6, "*رمز عبور باید حداقل ۶ کاراکتر باشد")
    .regex(/^[a-zA-Z0-9]+$/, "*رمز عبور فقط می‌تواند شامل حروف انگلیسی و اعداد باشد"),
});

// Phone step: only the mobile number is needed.
export const phoneNumberSchema = z.object({
  mobileNumber: z
    .string()
    .min(1, "*لطفا شماره موبایل خود را وارد کنید")
    .regex(IRAN_MOBILE, "*.شماره موبایل معتبر نیست"),
});

export type RegistrationValues = z.infer<typeof registrationSchema>;
export type PhoneNumberValues = z.infer<typeof phoneNumberSchema>;
