import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function HeroSection() {
  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-10 pt-6 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-10">
      <div className="rounded-[34px] bg-hero-grid p-8 sm:p-10">
        <span className="eyebrow">Subscription for impact</span>
        <h1 className="mt-5 max-w-xl font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl lg:text-6xl">
          A calmer, cleaner way to turn every round into recurring charity support.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-8 text-ink/72 sm:text-lg">
          Members subscribe, save their latest scores, enter the monthly draw, and direct a share
          of every payment to a charity they care about.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/register">
            <Button className="w-full sm:w-auto">Create account</Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost" className="w-full sm:w-auto">
              View member dashboard
            </Button>
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden p-6 sm:p-8">
        <div className="flex items-center justify-between text-sm text-ink/55">
          <span>Live monthly outlook</span>
          <span>March draw</span>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-3xl bg-mist p-5">
            <p className="text-sm text-ink/55">Projected donations</p>
            <p className="mt-2 font-display text-3xl font-bold">$28,400</p>
          </div>
          <div className="rounded-3xl bg-sand p-5">
            <p className="text-sm text-ink/55">Jackpot carryover</p>
            <p className="mt-2 font-display text-3xl font-bold">$12,750</p>
          </div>
          <div className="col-span-2 rounded-3xl bg-ink p-5 text-white">
            <p className="text-sm text-white/65">Member confidence</p>
            <p className="mt-3 text-sm leading-7 text-white/88">
              The product experience is designed to feel more like a transparent giving platform
              than a novelty sports app.
            </p>
          </div>
        </div>
      </Card>
    </section>
  );
}
