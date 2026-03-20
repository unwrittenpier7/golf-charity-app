import { Card } from "@/components/ui/Card";
import { DrawResult } from "@/types/api";

export function DrawPanel({ results }: { results: DrawResult[] }) {
  return (
    <Card className="p-5">
      <h2 className="font-display text-2xl font-bold">Recent draw results</h2>
      <p className="mt-2 text-sm text-ink/58">Structured outcomes help members understand exactly what they matched.</p>
      <div className="mt-5 space-y-3">
        {results.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-ink/10 bg-white px-4 py-6 text-sm text-ink/55">
            No winnings recorded in the latest draw yet.
          </div>
        ) : null}
        {results.map((result) => (
          <div key={result.id} className="rounded-[22px] border border-ink/8 bg-white px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-ink/48">{result.tier}</p>
                <p className="mt-1 font-display text-2xl font-bold">{result.matches_count} matches</p>
              </div>
              <p className="text-right text-sm text-ink/58">${result.prize_amount.toFixed(2)}</p>
            </div>
            {result.matched_numbers?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {result.matched_numbers.map((value) => (
                  <span
                    key={`${result.id}-${value}`}
                    className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-ink/75"
                  >
                    {value}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}
