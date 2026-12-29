# سقفینو

وب‌سایت املاک و مستغلات با **Next.js 16 (App Router)**، **React 19**، **MongoDB** و **Better Auth**.

## فناوری‌ها

| بخش | فناوری |
|---|---|
| هسته | Next.js 16 (Server Components و Route Handlers)، React 19، TypeScript |
| داده | MongoDB با Mongoose؛ محتوای سایت (منو، فوتر، شهرها) و کاتالوگ در دیتابیس |
| احراز هویت | Better Auth با افزونه username (شماره موبایل به‌عنوان نام کاربری) |
| استایل | Tailwind CSS v4 و فونت شبنم؛ `src/styles/final.css` هنوز بارگذاری می‌شود (در حال حذف) |
| فرم و اعتبارسنجی | react-hook-form، zod، `@hookform/resolvers` |
| وضعیت سمت کلاینت | Zustand |

## راه‌اندازی

1. فایل `.env.local` را بسازید (این فایل در git نیست). متغیرهای لازم:
   - `MONGODB_URI`: آدرس MongoDB
   - `BETTER_AUTH_SECRET`: کلید رمزنگاری Better Auth (مقدار تصادفی و محرمانه)
   - `BETTER_AUTH_URL`: آدرس اصلی سایت، مثلاً `http://localhost:3000`
   - `BETTER_AUTH_TRUSTED_ORIGINS` (اختیاری): آدرس‌های دیگر مجاز، جدا شده با کاما
2. وابستگی‌ها را نصب کنید: `npm install`
3. داده‌های نمونه و محتوای سایت را وارد دیتابیس کنید: `npm run seed`
4. سرور توسعه را اجرا کنید: `npm run dev` (آدرس `http://localhost:3000`)

## اسکریپت‌ها

| دستور | کار |
|---|---|
| `npm run dev` | سرور توسعه Next.js |
| `npm run build` / `npm start` | ساخت و اجرای نسخه تولید |
| `npm run lint` | ESLint |
| `npm run typecheck` | بررسی تایپ‌ها با TypeScript |
| `npm run seed` | ورود داده‌های نمونه و محتوای سایت (تکرارپذیر) |
| `npm run seed -- --remove` | حذف فقط داده‌های نمونه (`isSample: true`) |

## ساختار

```
src/
  app/                 مسیرها: (home)، (site)، و Route Handlers در api/
    api/auth/          Better Auth
    api/listings, agents, realestate-cards, news, health
  components/          کامپوننت‌ها (features، layout، ui)
  hooks/               هوک‌های مشترک (مثلاً use-auth-flow)
  lib/
    auth/              تنظیمات Better Auth، کلاینت، اقدام‌های بازیابی رمز
    db/                اتصال MongoDB، مدل‌ها، خواننده محتوای سایت، هندلرهای کاتالوگ
    site/              نوع‌های محتوا و نگاشت آیکون‌ها
    validation/        اسکیماهای zod
  stores/              Zustand
scripts/seed/          داده‌های نمونه کاتالوگ و محتوای سایت برای دیتابیس
public/                فایل‌های استاتیک
```

## احراز هویت

- ورود و ثبت‌نام با شماره موبایل و رمز عبور. اگر شماره حساب داشته باشد، صفحه رمز نمایش داده می‌شود؛ در غیر این صورت ثبت‌نام.
- ثبت‌نام همراه با یک **سؤال امنیتی** و پاسخ آن است. پاسخ فقط به‌صورت هش ذخیره می‌شود.
- **بازیابی رمز** فقط با پاسخ سؤال امنیتی انجام می‌شود (بدون کد پیامکی یا ایمیل). پنج پاسخ اشتباه، بازیابی را ۱۵ دقیقه قفل می‌کند.
- برای شماره‌های ثبت‌نام‌نشده هم سؤال و پیام خطا مانند حساب واقعی است، تا از روی پاسخ‌ها نتوان شماره‌های ثبت‌شده را پیدا کرد.
- ایمیل داخلی حساب (`<موبایل>@users.saghfinoo.invalid`) فقط شناسه فنی است و ایمیل واقعی ارسال نمی‌کند.

## API (فقط خواندنی)

| مسیر | توضیح |
|---|---|
| `GET /api/listings` | فیلترهای `city`، `propertyType`، `transactionType`؛ `page`، `limit` |
| `GET /api/listings/:id` | جزئیات آگهی |
| `GET /api/agents`، `GET /api/agents/:id` | مشاوران املاک |
| `GET /api/realestate-cards` | کارت‌های املاک |
| `GET /api/news` | فیلتر `category`؛ `page`، `limit` |
| `GET /api/health` | وضعیت سرور و دیتابیس |

## تست و مدیریت

| دستور | کار |
|---|---|
| `npm run test:unit` | تست‌های واحد (نقش ادمین، بازیابی، قوانین حذف، صفحه‌بندی) |
| `npm run test:api` | تست HTTP پنل ادمین؛ اپ باید در `BASE_URL` (پیش‌فرض `http://localhost:3000`) اجرا باشد |
| `npm run test:e2e` | تست مرورگری (Playwright): چیدمان در عرض‌های ۳۲۰ تا ۱۴۴۰، ورود مهمان به ادمین، و قفل بازیابی؛ اول `npm run build` را اجرا کنید |
| `npm run admin:promote -- 0912...` | دادن نقش ادمین به یک حساب موجود |

## وضعیت پروژه

- پنل ادمین فعلاً مشاهده جدول‌ها و حذف ردیف را دارد؛ ایجاد و ویرایش هنوز نیست.
- `src/styles/final.css` به‌عنوان لایه‌ی قدیمی استایل باقی مانده، چون چیدمان بسیاری از صفحه‌ها به آن وابسته است. پورت آن به Tailwind مرحله‌ی جداگانه است.
- صفحه‌ی `/buy` از نظر ترتیب و فاصله‌ی بخش‌ها با طرح هم‌خوان است، ولی تطابق پیکسلی کامل ندارد (داده‌ی دفاتر املاک و تصاویر طرح در مخزن نیست).
- تست‌های E2E با Playwright در `tests/e2e/` هستند (با تأیید شما اضافه شد).
