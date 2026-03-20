import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";

export function AdminOverview({
  totalUsers,
  totalPrizePool,
  jackpotCarryover,
  charityAllocated
}: {
  totalUsers: number;
  totalPrizePool: number;
  jackpotCarryover: number;
  charityAllocated: number;
}) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={String(totalUsers)} detail="Registered accounts" />
        <StatCard
          label="Total prize pool"
          value={`$${totalPrizePool.toFixed(2)}`}
          detail="Across created draws"
        />
        <StatCard
          label="Jackpot carryover"
          value={`$${jackpotCarryover.toFixed(2)}`}
          detail="Current rollover amount"
        />
        <StatCard
          label="Charity allocated"
          value={`$${charityAllocated.toFixed(2)}`}
          detail="Tracked across allocations"
        />
      </div>
      <Card className="grid gap-4 p-5 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-bold">Operational checklist</h2>
          <div className="mt-4 space-y-3 text-sm text-ink/65">
            <p>1. Review open draw eligibility before execution.</p>
            <p>2. Confirm monthly prize pool and previous jackpot rollover.</p>
            <p>3. Execute draw and verify persisted winner records.</p>
          </div>
        </div>
        <div className="rounded-[24px] bg-paper p-4">
          <p className="text-sm text-ink/48">Admin note</p>
          <p className="mt-3 text-sm leading-7 text-ink/66">
            This UI is intentionally restrained and data-forward so operational tasks feel clear on
            both mobile and desktop.
          </p>
        </div>
      </Card>
    </div>
  );
}
