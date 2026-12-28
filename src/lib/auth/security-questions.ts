// Fixed list of security questions for account recovery (no SMS or email needed).
export const SECURITY_QUESTIONS = [
  "نام اولین حیوان خانگی شما چیست؟",
  "نام شهر محل تولد مادرتان چیست؟",
  "نام اولین مدرسه‌ای که رفته‌اید چیست؟",
  "نام کوچک بهترین دوست دوران کودکی شما چیست؟",
] as const;

export type SecurityQuestion = (typeof SECURITY_QUESTIONS)[number];
