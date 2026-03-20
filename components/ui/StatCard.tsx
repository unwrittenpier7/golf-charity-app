import { Card } from "@/components/ui/Card";

export function StatCard({
  label,
  value,
  detail
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-sm text-ink/55">{label}</p>
      <p className="mt-3 font-display text-3xl font-bold text-ink">{value}</p>
      <p className="mt-2 text-sm text-ink/60">{detail}</p>
    </Card>
  );
}
