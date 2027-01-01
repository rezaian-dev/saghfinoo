# وابستگی‌ها و دلیل استفاده از هر کدام

هر وابستگی در `package.json` این‌جا توضیح داده شده است، همراه با مستند رسمی آن. قاعده‌ی پروژه: اگر کتابخانه‌ای کار یک ویژگی را با مستندات رسمی و بدون کتابخانه‌ی اضافی انجام می‌دهد، کتابخانه‌ی جدید اضافه نمی‌شود.

## هسته و داده

| بسته | نسخه | دلیل استفاده | مستند رسمی |
|---|---|---|---|
| `next` | ^16.5.3 | مسیرگذاری App Router، رندر سرور، ISR و SSG، Route Handlers و تصویرهای بهینه | https://nextjs.org/docs |
| `react`, `react-dom` | ^19.3.1 | رابط کاربری؛ Server و Client Components | https://react.dev |
| `mongodb` | ^7.10.1 | درایور رسمی MongoDB برای Node.js؛ Better Auth و اتصال‌های خام | https://www.mongodb.com/docs/drivers/node/current/ |
| `mongoose` | ^9.13.7 | مدل‌های آگهی، اخبار، دفاتر و مشاوران با schema و index | https://mongoosejs.com/docs/ |
| `@better-auth/mongo-adapter` | ^1.7.32 | اتصال Better Auth به MongoDB | https://www.better-auth.com/docs/adapters/mongo |
| `better-auth` | ^1.7.32 | ورود و ثبت‌نام، نشست، افزونه‌ی username | https://www.better-auth.com/docs |

## فرم، اعتبارسنجی و محتوا

| بسته | نسخه | دلیل استفاده | مستند رسمی |
|---|---|---|---|
| `react-hook-form` | ^7.54.2 | مدیریت فرم‌ها بدون رندر اضافه | https://react-hook-form.com/docs |
| `@hookform/resolvers` | ^5.9.2 | اتصال zod به react-hook-form | https://github.com/react-hook-form/resolvers |
| `zod` | ^4.6.7 | اعتبارسنجی ورودی‌ها در سرور و فرم‌ها با یک schema | https://zod.dev |
| `react-markdown` | ^10.1.0 | نمایش متن مقاله‌ها از Markdown بدون HTML خام | https://github.com/remarkjs/react-markdown |
| `remark-gfm` | ^4.0.1 | جدول و فهرست‌های GFM در مقاله‌ها | https://github.com/remarkjs/remark-gfm |

## رابط کاربری و استایل

| بسته | نسخه | دلیل استفاده | مستند رسمی |
|---|---|---|---|
| `tailwindcss`, `@tailwindcss/postcss` | ^4.3.5 | سیستم استایل؛ کلاس‌های ابزاری و متغیرهای تم | https://tailwindcss.com/docs |
| `tw-animate-css` | ^1.5.0 | انیمیشن‌های آماده‌ی shadcn/ui؛ انیمیشن‌های CSS بدون JavaScript | https://github.com/Wombosvideo/tw-animate-css |
| `radix-ui` | ^1.10.1 | کامپوننت‌های بدون استایل و قابل دسترس (Dialog، Popover، Select، Tooltip) | https://www.radix-ui.com/primitives/docs |
| `motion` | ^15.1.0 | انیمیشن ورود و ثبت‌نام (چرخش سه‌بعدی و جابه‌جایی تب) با `LazyMotion` و `domMax` برای کاهش حجم بسته؛ فقط در صفحات احراز هویت | https://motion.dev/docs/react-lazy-motion |
| `shadcn` (CLI) | ^4.24.1 | تولید کامپوننت‌های UI در کد پروژه، نه وابستگی زمان اجرا | https://ui.shadcn.com/docs |
| `class-variance-authority` | ^0.7.1 | نسخه‌های دکمه و نشانگرها با variant | https://cva.style/docs |
| `clsx`, `tailwind-merge` | ^2.1.1, ^3.7.3 | ترکیب امن کلاس‌های شرطی و حذف تعارض‌های Tailwind | https://github.com/dcastil/tailwind-merge |
| `lucide-react` | ^1.96.0 | آیکن‌های سبک با tree-shaking | https://lucide.dev/guide/packages/lucide-react |
| `sonner` | ^2.0.8 | اعلان‌های کوتاه (جایگزین react-toastify) | https://sonner.emilkowal.ski/ |
| `embla-carousel-react` | ^8.6.0 | اسلایدر اخبار و گالری با موتور سبک | https://www.embla-carousel.com/ |
| `leaflet` | ^1.9.4 | نقشه‌ی آگهی‌ها؛ بارگذاری فقط وقتی نقشه نزدیک صفحه است | https://leafletjs.com/reference.html |

## ابزارهای توسعه و تست

| بسته | دلیل استفاده | مستند رسمی |
|---|---|---|
| `typescript` | بررسی نوع در کد و در build | https://www.typescriptlang.org/docs |
| `eslint`, `eslint-config-next` | کیفیت کد؛ eslint-config-next قواعد Core Web Vitals و TypeScript را در flat config می‌دهد | https://nextjs.org/docs/app/api-reference/config/eslint |
| `@playwright/test` | تست‌های e2e (ادمین و moderation) | https://playwright.dev/docs/intro |
| `tsx` | اجرای اسکریپت seed با TypeScript | https://tsx.is |
| `postcss` | پردازش CSS برای Tailwind | https://postcss.org |
| `@types/node`, `@types/react`, `@types/react-dom`, `@types/leaflet` | تعریف نوع‌ها | https://www.typescriptlang.org/dt/search |

## حذف‌شده‌ها

- `zustand`: وضعیت سرور و نشست با React Context و `useSyncExternalStore` پوشش داده شد.
- `react-toastify`: با `sonner` جایگزین شد.
- `motion`: انیمیشن‌ها با CSS و `tw-animate-css` انجام می‌شوند.
