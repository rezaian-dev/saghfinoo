import { z } from "zod";

// Iranian mobile number: 09xxxxxxxxx, +989xxxxxxxxx or 989xxxxxxxxx.
const IRAN_MOBILE = /^(09|\+989|989)[0-9]{9}$/;

// Phone step: only the mobile number is needed.
export const phoneNumberSchema = z.object({
  mobileNumber: z
    .string()
    .min(1, "*لطفا شماره موبایل خود را وارد کنید")
    .regex(IRAN_MOBILE, "*.شماره موبایل معتبر نیست"),
});

export type PhoneNumberValues = z.infer<typeof phoneNumberSchema>;

// Recovery: the mobile number identifies the account; the answer and new password reset it.
export const recoveryPhoneSchema = z.object({
  phone: z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
});

export const recoveryResetSchema = recoveryPhoneSchema.extend({
  answer: z.string().trim().min(1, "پاسخ را وارد کنید").max(100),
  newPassword: z
    .string()
    .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
    .regex(/^[a-zA-Z0-9]+$/, "رمز عبور فقط شامل حروف انگلیسی و عدد باشد"),
});

// Sign-up: name, mobile, password, and a recovery question with its answer.
export const signUpSchema = z.object({
  name: z.string().trim().min(2, "نام را وارد کنید").max(60),
  phone: recoveryPhoneSchema.shape.phone,
  password: recoveryResetSchema.shape.newPassword,
  securityQuestion: z.string().min(1, "سؤال امنیتی را انتخاب کنید"),
  securityAnswer: z.string().trim().min(2, "پاسخ را وارد کنید").max(100),
});

export type SignUpValues = z.infer<typeof signUpSchema>;

// Login step: password for the account identified by the mobile number.
export const loginSchema = z.object({
  password: z.string().min(1, "رمز عبور را وارد کنید"),
});
export type LoginValues = z.infer<typeof loginSchema>;
