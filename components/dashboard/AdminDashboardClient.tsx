"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminDrawControl } from "@/components/dashboard/AdminDrawControl";
import { AdminOverview } from "@/components/dashboard/AdminOverview";
import { WinnerVerificationPanel } from "@/components/dashboard/WinnerVerificationPanel";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { authStore } from "@/lib/auth";
import { ApiClientError, fetchAdminDashboard } from "@/lib/api";
import { AdminDashboardResponse, DrawExecutionResponse } from "@/types/api";

export function AdminDashboardClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(null);

  const loadDashboard = async () => {
    try {
      const data = await fetchAdminDashboard();
      setDashboard(data);
      setError(null);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        authStore.clearSession();
        router.replace("/login");
        return;
      }
      if (err instanceof ApiClientError && err.status === 403) {
        setError("Admin only");
        return;
      }
      setError(err instanceof Error ? err.message : "Failed to load admin dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, [router]);

  if (loading) {
    return (
      <div className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-80" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <Card className="p-5">
        <h2 className="font-display text-2xl font-bold">Unable to load admin dashboard</h2>
        <p className="mt-3 text-sm text-ink/60">{error ?? "Please try again."}</p>
      </Card>
    );
  }

  const maxCharityAmount = Math.max(...dashboard.charityTotals.map((item) => item.amount), 1);

  const handleExecuted = (result: DrawExecutionResponse) => {
    setDashboard((current) =>
      current
        ? {
            ...current,
            latestDraw: current.latestDraw
              ? {
                  ...current.latestDraw,
                  draw: {
                    ...current.latestDraw.draw,
                    status: "completed",
                    numbers_drawn: result.numbers
                  },
                  results: result.winners.map((winner, index) => ({
                    id: `${winner.entryId}-${index}`,
                    userId: winner.userId,
                    matchesCount: winner.matches,
                    tier: winner.tier,
                    prizeAmount: winner.prizeAmount,
                    matchedNumbers: winner.matchedNumbers
                  }))
                }
              : current.latestDraw
          }
        : current
    );
  };

  return (
    <div className="grid gap-6">
      <AdminOverview
        totalUsers={dashboard.totalUsers}
        totalPrizePool={dashboard.totalPrizePool}
        jackpotCarryover={dashboard.drawStats.jackpotCarryover}
        charityAllocated={dashboard.charityTotals.reduce((sum, item) => sum + item.amount, 0)}
      />

      <AdminDrawControl
        latestDraw={dashboard.latestDraw}
        onExecuted={handleExecuted}
        onCreated={() => {
          setLoading(true);
          void loadDashboard();
        }}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-lg font-semibold text-ink">Charity totals</h2>
          <div className="mt-4 space-y-4">
            {dashboard.charityTotals.map((charity) => (
              <div key={charity.charityId}>
                <div className="flex items-center justify-between text-sm text-ink/65">
                  <span>{charity.name}</span>
                  <span>${charity.amount.toFixed(2)}</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-ink/8">
                  <div
                    className="h-2 rounded-full bg-sea"
                    style={{ width: `${(charity.amount / maxCharityAmount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-lg font-semibold text-ink">Draw history</h2>
          <div className="mt-4 space-y-3">
            {dashboard.drawHistory.map((draw) => (
              <div key={draw.id} className="rounded-[22px] bg-paper p-4 text-sm text-ink/66">
                <p>{draw.draw_month}</p>
                <p className="mt-1">Status: {draw.status}</p>
                <p className="mt-1">Prize pool: ${Number(draw.total_prize_pool).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <WinnerVerificationPanel />
    </div>
  );
}
