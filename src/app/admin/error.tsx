"use client";

// Admin error boundary: shows a retry action instead of a blank page.
export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-md space-y-4 rounded-xl bg-white p-8 text-center shadow-border">
      <h2 className="text-xl font-bold text-gray-12">خطا در بارگذاری پنل</h2>
      <p className="text-sm text-gray-8">اطلاعات این صفحه بارگذاری نشد. دوباره تلاش کنید.</p>
      <button type="button" onClick={reset} className="rounded-lg bg-primary px-5 py-2 font-bold text-white">تلاش دوباره</button>
    </div>
  );
}
