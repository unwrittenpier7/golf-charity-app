import { supabase } from "../../config/supabase.js";
import { drawService } from "../draws/draw.service.js";
import { charityService } from "../charity/charity.service.js";
import { scoreService } from "../scores/score.service.js";
import { subscriptionService } from "../subscriptions/subscription.service.js";
import { assertNoDbError } from "../../utils/supabase.js";

const roundMoney = (value: number) => Number(value.toFixed(2));

export const dashboardService = {
  async getUserDashboard(userId: string) {
    const [subscription, scores, charityPreference, latestDraw, winnings] = await Promise.all([
      subscriptionService.getActiveSubscription(userId),
      scoreService.listUserScores(userId),
      charityService.getPreference(userId),
      drawService.getLatestDrawWithResults(),
      drawService.getUserWinnings(userId)
    ]);

    return {
      subscription,
      scores,
      charityPreference,
      winnings,
      latestDraw
    };
  },

  async getAdminDashboard() {
    const [
      { count: totalUsers, error: usersError },
      { data: draws, error: drawsError },
      { data: allocations, error: allocationsError },
      { data: drawEntries, error: entriesError },
      latestDraw
    ] = await Promise.all([
      supabase.from("users").select("*", { count: "exact", head: true }),
      supabase.from("monthly_draws").select("*").order("draw_month", { ascending: false }),
      supabase.from("charity_allocations").select("amount_allocated, charity_id, charities(name)"),
      supabase.from("draw_entries").select("id, draw_id"),
      drawService.getLatestDrawWithResults()
    ]);

    assertNoDbError(usersError, "Failed to fetch user count");
    assertNoDbError(drawsError, "Failed to fetch draws");
    assertNoDbError(allocationsError, "Failed to fetch charity totals");
    assertNoDbError(entriesError, "Failed to fetch draw entries");

    const drawList = draws ?? [];
    const charityTotalsMap = new Map<string, { charityId: string; name: string; amount: number }>();

    for (const allocation of allocations ?? []) {
      const charityName =
        (allocation.charities as { name?: string } | null)?.name ?? "Unknown charity";
      const existing = charityTotalsMap.get(allocation.charity_id) ?? {
        charityId: allocation.charity_id,
        name: charityName,
        amount: 0
      };
      existing.amount += Number(allocation.amount_allocated ?? 0);
      charityTotalsMap.set(allocation.charity_id, existing);
    }

    const totalPrizePool = roundMoney(
      drawList.reduce((sum, draw) => sum + Number(draw.total_prize_pool ?? 0), 0)
    );
    const jackpotCarryover = Number(latestDraw?.draw?.jackpot_rollover_amount ?? 0);

    return {
      totalUsers: totalUsers ?? 0,
      totalPrizePool,
      charityTotals: [...charityTotalsMap.values()]
        .map((item) => ({ ...item, amount: roundMoney(item.amount) }))
        .sort((a, b) => b.amount - a.amount),
      drawStats: {
        totalDraws: drawList.length,
        completedDraws: drawList.filter((draw) => draw.status === "completed").length,
        totalParticipants: (drawEntries ?? []).length,
        jackpotCarryover: roundMoney(jackpotCarryover)
      },
      latestDraw,
      drawHistory: drawList.slice(0, 6)
    };
  }
};
