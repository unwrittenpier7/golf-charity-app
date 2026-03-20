import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

export function ImpactPanel() {
  return (
    <section id="impact" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionHeading
          eyebrow="Impact tracking"
          title="Charity is central, visible, and measurable."
          description="Members can choose a charity, keep at least 10% of each payment going to impact, and view contribution history without digging through clutter."
        />
        <Card className="grid gap-4 p-6 sm:grid-cols-3">
          <div>
            <p className="text-sm text-ink/50">Active charities</p>
            <p className="mt-2 font-display text-3xl font-bold">24</p>
          </div>
          <div>
            <p className="text-sm text-ink/50">Average contribution</p>
            <p className="mt-2 font-display text-3xl font-bold">14.8%</p>
          </div>
          <div>
            <p className="text-sm text-ink/50">Verified monthly payouts</p>
            <p className="mt-2 font-display text-3xl font-bold">100%</p>
          </div>
        </Card>
      </div>
    </section>
  );
}
