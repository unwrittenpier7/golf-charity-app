import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";

export function DashboardPreview() {
  return (
    <section id="dashboards" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <SectionHeading
        eyebrow="Dashboards"
        title="Different views for members and operators."
        description="The product separates day-to-day member actions from admin oversight so each role sees only what matters."
      />
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <p className="text-sm text-sea">User dashboard</p>
          <h3 className="mt-3 font-display text-2xl font-bold">Subscription, scores, results, and charity in one place.</h3>
          <p className="mt-3 text-sm leading-7 text-ink/68">
            Members can track their last five scores, review monthly draw outcomes, and update their chosen charity.
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-coral">Admin dashboard</p>
          <h3 className="mt-3 font-display text-2xl font-bold">Monitor revenue, impact, and draw execution.</h3>
          <p className="mt-3 text-sm leading-7 text-ink/68">
            Admins get prize pool visibility, rollover state, winner counts, and contribution summaries.
          </p>
        </Card>
      </div>
    </section>
  );
}
