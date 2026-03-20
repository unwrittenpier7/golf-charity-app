"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CharityPanel } from "@/components/dashboard/CharityPanel";
import { DrawPanel } from "@/components/dashboard/DrawPanel";
import { ScorePanel } from "@/components/dashboard/ScorePanel";
import { SubscriptionPaymentCard } from "@/components/dashboard/SubscriptionPaymentCard";
import { WinningsPanel } from "@/components/dashboard/WinningsPanel";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { authStore } from "@/lib/auth";
import { ApiClientError, fetchCharities, fetchSubscriptionPlans, fetchUserDashboard } from "@/lib/api";
import { Charity, SubscriptionPlan, UserDashboardResponse } from "@/types/api";

export function UserDashboardClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<UserDashboardResponse | null>(null);
  const [charities, setCharities] = useState<Charity[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashboardData, charitiesData, plansData] = await Promise.all([
          fetchUserDashboard(),
          fetchCharities(),
          fetchSubscriptionPlans()
        ]);
        setDashboard(dashboardData);
        setCharities(charitiesData);
        setPlans(plansData);
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          authStore.clearSession();
          router.replace("/login");
          return;
        }
        if (err instanceof ApiClientError && err.status === 403) {
          setError("You do not have access to this dashboard.");
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [router]);

  if (loading) {
    return (
      <div className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <Skeleton className="h-[28rem]" />
          <div className="grid gap-4">
            <Skeleton className="h-56" />
            <Skeleton className="h-72" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <Card className="p-5">
        <h2 className="font-display text-2xl font-bold">Unable to load dashboard</h2>
        <p className="mt-3 text-sm text-ink/60">{error ?? "Please try again."}</p>
      </Card>
    );
  }

  const latestWinnings = dashboard.winnings.entries[0]?.prizeAmount ?? 0;
  const bestRecentScore =
    dashboard.scores.length > 0 ? Math.min(...dashboard.scores.map((score) => score.score)) : 0;
  const latestResults =
    dashboard.latestDraw?.results
      .filter((result) => result.userId === authStore.getUser()?.id)
      .map((result) => ({
        id: result.id,
        matches_count: result.matchesCount,
        tier: result.tier,
        prize_amount: result.prizeAmount,
        matched_numbers: result.matchedNumbers
      })) ?? [];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Subscription"
          value={dashboard.subscription?.status ?? "Inactive"}
          detail={dashboard.subscription?.subscription_plans?.name ?? "No active plan"}
        />
        <StatCard
          label="Charity share"
          value={`${dashboard.charityPreference?.contribution_percent ?? 10}%`}
          detail={dashboard.charityPreference?.charities?.name ?? "No charity selected"}
        />
        <StatCard
          label="Best recent score"
          value={bestRecentScore ? String(bestRecentScore) : "--"}
          detail="Lowest score from your last five"
        />
        <StatCard
          label="Total winnings"
          value={`$${dashboard.winnings.totalAmount.toFixed(2)}`}
          detail={latestWinnings ? `Latest prize $${latestWinnings.toFixed(2)}` : "No winnings yet"}
        />
      </div>
      <div className="mt-4">
        <SubscriptionPaymentCard
          subscription={dashboard.subscription}
          plans={plans}
          onActivated={(subscription) =>
            setDashboard((current) => (current ? { ...current, subscription } : current))
          }
        />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <ScorePanel scores={dashboard.scores} />
        <div className="grid gap-4">
          <CharityPanel charities={charities} />
          <DrawPanel results={latestResults} />
        </div>
      </div>
      <div className="mt-4">
        <WinningsPanel
          winnings={dashboard.winnings}
          onProofUploaded={(drawResultId, update) =>
            setDashboard((current) =>
              current
                ? {
                    ...current,
                    winnings: {
                      ...current.winnings,
                      entries: current.winnings.entries.map((entry) =>
                        entry.id === drawResultId ? { ...entry, ...update } : entry
                      )
                    }
                  }
                : current
            )
          }
        />
      </div>
    </>
  );
}
