export function AuthShell({
  title,
  description,
  children
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[32px] bg-ink p-8 text-white">
          <span className="eyebrow border-white/15 bg-white/10 text-white/70">{title}</span>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight">{title}</h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/72">{description}</p>
        </section>
        <section className="panel p-6 sm:p-8">{children}</section>
      </div>
    </main>
  );
}
