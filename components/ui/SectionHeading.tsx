export function SectionHeading({
  eyebrow,
  title,
  description
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink md:text-4xl">
        {title}
      </h2>
      <p className="mt-3 text-base leading-7 text-ink/70">{description}</p>
    </div>
  );
}
