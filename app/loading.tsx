export default function Loading() {
  return (
    <div className="container-page flex min-h-[50vh] flex-col items-center justify-center py-20">
      <span className="relative grid h-16 w-16 place-items-center rounded-full bg-sage text-3xl">
        🐾
        <span className="absolute inset-0 animate-ping rounded-full border border-moss/30" />
      </span>
      <p className="mt-4 text-sm font-semibold text-ink-soft">Sebentar ya, kami siapkan…</p>
    </div>
  );
}
