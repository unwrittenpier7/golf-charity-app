import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

const features = [
  {
    title: "Quietly powerful subscriptions",
    text: "Monthly and yearly plans are easy to manage, with charity allocation visible from day one."
  },
  {
    title: "Score snapshots that stay fair",
    text: "The latest five scores are captured cleanly and used consistently for draw entry and verification."
  },
  {
    title: "Structured draw outcomes",
    text: "Three, four, and five match tiers are clear, auditable, and easy to explain to members."
  }
];

export function FeatureGrid() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <SectionHeading
        eyebrow="How it works"
        title="Built for trust, not gimmicks."
        description="Every step is intentionally simple for members and operationally clear for admins."
      />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.title} className="p-6">
            <h3 className="font-display text-xl font-bold">{feature.title}</h3>
            <p className="mt-3 text-sm leading-7 text-ink/68">{feature.text}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
