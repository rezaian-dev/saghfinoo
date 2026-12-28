// Placeholder for routes that are not built yet; keeps the shared header and footer.
export default function ComingSoonPage({ title }: { title: string }) {
  return (
    <section className="container flex min-h-[40vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <h1 className="text-2xl font-bold text-gray-12 md:text-[32px]">{title}</h1>
      <p className="text-gray-8">این بخش به‌زودی راه‌اندازی می‌شود.</p>
    </section>
  );
}
