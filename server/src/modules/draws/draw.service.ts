import { supabase } from "../../config/supabase.js";
import { subscriptionService } from "../subscriptions/subscription.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { assertNoDbError } from "../../utils/supabase.js";
import {
  computeDrawResults,
  generateMonthlyDrawNumbers,
  normalizeScoreSet
} from "./draw.logic.js";

type DrawRecord = {
  id: string;
  draw_month: string;
  status: "draft" | "open" | "closed" | "completed";
  total_prize_pool: number;
  numbers_drawn: number[];
  jackpot_carryover_amount?: number | null;
  jackpot_rollover_amount?: number | null;
  score_min?: number | null;
  score_max?: number | null;
};

type DrawResultRecord = {
  id: string;
  matches_count: number;
  tier: string;
  prize_amount: number;
  proof_url?: string | null;
  verification_status?: "pending" | "approved" | "rejected";
  verified_by?: string | null;
  verified_at?: string | null;
  rejection_reason?: string | null;
  matched_numbers?: unknown;
  score_snapshot?: unknown;
  draw_entries?:
    | {
        draw_id: string;
        user_id: string;
        score_snapshot?: unknown;
      }
    | {
        draw_id: string;
        user_id: string;
      }[];
};

const coerceNumberArray = (value: unknown): number[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item));
};

const getLatestFiveScores = async (userId: string) => {
  const { data, error } = await supabase
    .from("score_entries")
    .select("score, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(5);

  assertNoDbError(error, "Failed to fetch user scores");

  if (!data || data.length < 5) {
    throw new ApiError(400, "User must have exactly 5 stored scores before entering a draw");
  }

  return normalizeScoreSet(data.map((row) => Number(row.score)));
};

const getPreviousJackpotRollover = async (drawMonth: string) => {
  const { data, error } = await supabase
    .from("monthly_draws")
    .select("jackpot_rollover_amount, executed_at")
    .lt("draw_month", drawMonth)
    .eq("status", "completed")
    .order("draw_month", { ascending: false })
    .limit(1)
    .maybeSingle();

  assertNoDbError(error, "Failed to fetch previous draw rollover");
  return Number(data?.jackpot_rollover_amount ?? 0);
};

const getActiveSubscriptionsForDraw = async () => {
  const { data, error } = await supabase
    .from("subscriptions")
    .select("id, user_id, created_at")
    .eq("status", "active")
    .gt("ends_at", new Date().toISOString())
    .order("created_at", { ascending: false });

  assertNoDbError(error, "Failed to fetch active subscriptions");

  const latestByUser = new Map<string, { id: string; user_id: string; created_at: string }>();
  for (const subscription of data ?? []) {
    if (!latestByUser.has(subscription.user_id)) {
      latestByUser.set(subscription.user_id, subscription);
    }
  }

  return [...latestByUser.values()];
};

const getExistingDrawEntryUserIds = async (drawId: string) => {
  const { data, error } = await supabase
    .from("draw_entries")
    .select("user_id")
    .eq("draw_id", drawId);

  assertNoDbError(error, "Failed to fetch existing draw entries");
  return new Set((data ?? []).map((entry) => entry.user_id));
};

const getLatestScoreSnapshots = async (userIds: string[]) => {
  if (userIds.length === 0) {
    return new Map<string, number[]>();
  }

  const { data, error } = await supabase
    .from("score_entries")
    .select("user_id, score, created_at")
    .in("user_id", userIds)
    .order("user_id", { ascending: true })
    .order("created_at", { ascending: false });

  assertNoDbError(error, "Failed to fetch score snapshots");

  const snapshotMap = new Map<string, number[]>();

  for (const row of data ?? []) {
    const current = snapshotMap.get(row.user_id) ?? [];
    if (current.length < 5) {
      current.push(Number(row.score));
      snapshotMap.set(row.user_id, current);
    }
  }

  for (const [userId, scores] of snapshotMap.entries()) {
    if (scores.length < 5) {
      snapshotMap.delete(userId);
      continue;
    }

    snapshotMap.set(userId, normalizeScoreSet(scores));
  }

  return snapshotMap;
};

const flattenWinners = (computation: Awaited<ReturnType<typeof computeDrawResults>>) => [
  ...computation.winnersByTier["5_match"],
  ...computation.winnersByTier["4_match"],
  ...computation.winnersByTier["3_match"]
];

const formatExecutionResponse = (
  drawId: string,
  numbers: number[],
  computation: Awaited<ReturnType<typeof computeDrawResults>>
) => ({
  drawId,
  numbers,
  winners: flattenWinners(computation).map((winner) => ({
    entryId: winner.entryId,
    userId: winner.userId,
    tier: winner.tier,
    matches: winner.matches,
    matchedNumbers: winner.matchedNumbers,
    prizeAmount: winner.prizeAmount
  })),
  summary: {
    totalParticipants: computation.summary.validEntries,
    winnersByTier: {
      "5_match": computation.summary.tier5Winners,
      "4_match": computation.summary.tier4Winners,
      "3_match": computation.summary.tier3Winners
    },
    prizeDistribution: {
      "5_match": computation.prizePools.tier5Pool,
      "4_match": computation.prizePools.tier4Pool,
      "3_match": computation.prizePools.tier3Pool,
      rolloverAmount: computation.rollover.amount
    }
  },
  invalidEntries: computation.invalidEntries
});

const getResultsForDraw = async (drawId: string) => {
  const { data, error } = await supabase
    .from("draw_results")
    .select("*, draw_entries!inner(draw_id, user_id, score_snapshot)")
    .eq("draw_entries.draw_id", drawId);

  assertNoDbError(error, "Failed to fetch draw results");
  return (data ?? []) as DrawResultRecord[];
};

const getDrawIdFromRelation = (drawEntries: DrawResultRecord["draw_entries"]) => {
  if (Array.isArray(drawEntries)) {
    return drawEntries[0]?.draw_id ?? null;
  }

  return drawEntries?.draw_id ?? null;
};

const getUserIdFromRelation = (drawEntries: DrawResultRecord["draw_entries"]) => {
  if (Array.isArray(drawEntries)) {
    return drawEntries[0]?.user_id ?? null;
  }

  return drawEntries?.user_id ?? null;
};

export const drawService = {
  async syncUserToOpenDraws(userId: string) {
    const subscription = await subscriptionService.getActiveSubscription(userId);
    if (!subscription) {
      return { insertedCount: 0 };
    }

    let latestScores: number[];
    try {
      latestScores = await getLatestFiveScores(userId);
    } catch {
      return { insertedCount: 0 };
    }

    const { data: openDraws, error: drawsError } = await supabase
      .from("monthly_draws")
      .select("id")
      .eq("status", "open");

    assertNoDbError(drawsError, "Failed to fetch open draws");

    if (!openDraws || openDraws.length === 0) {
      return { insertedCount: 0 };
    }

    const drawIds = openDraws.map((draw) => draw.id);

    const { data: existingEntries, error: entriesError } = await supabase
      .from("draw_entries")
      .select("draw_id")
      .eq("user_id", userId)
      .in("draw_id", drawIds);

    assertNoDbError(entriesError, "Failed to fetch existing user draw entries");

    const existingDrawIds = new Set((existingEntries ?? []).map((entry) => entry.draw_id));
    const payload = drawIds
      .filter((drawId) => !existingDrawIds.has(drawId))
      .map((drawId) => ({
        draw_id: drawId,
        user_id: userId,
        subscription_id: subscription.id,
        score_snapshot: latestScores,
        is_eligible: true
      }));

    if (payload.length === 0) {
      return { insertedCount: 0 };
    }

    const { error: insertError } = await supabase.from("draw_entries").insert(payload);
    assertNoDbError(insertError, "Failed to sync user into open draws");

    return { insertedCount: payload.length };
  },

  async populateDrawEntries(drawId: string) {
    const activeSubscriptions = await getActiveSubscriptionsForDraw();
    const existingEntryUserIds = await getExistingDrawEntryUserIds(drawId);
    const candidateSubscriptions = activeSubscriptions.filter(
      (subscription) => !existingEntryUserIds.has(subscription.user_id)
    );

    const snapshotsByUser = await getLatestScoreSnapshots(
      candidateSubscriptions.map((subscription) => subscription.user_id)
    );

    const payload = candidateSubscriptions
      .filter((subscription) => snapshotsByUser.has(subscription.user_id))
      .map((subscription) => ({
        draw_id: drawId,
        user_id: subscription.user_id,
        subscription_id: subscription.id,
        score_snapshot: snapshotsByUser.get(subscription.user_id),
        is_eligible: true
      }));

    if (payload.length === 0) {
      return { insertedCount: 0 };
    }

    const { error } = await supabase.from("draw_entries").insert(payload);
    assertNoDbError(error, "Failed to populate draw entries");

    return { insertedCount: payload.length };
  },

  async createMonthlyDraw(input: {
    drawMonth: string;
    totalPrizePool: number;
    scoreMin: number;
    scoreMax: number;
  }) {
    const { data: existingDraw, error: existingDrawError } = await supabase
      .from("monthly_draws")
      .select("id, draw_month, status")
      .eq("draw_month", input.drawMonth)
      .maybeSingle();

    assertNoDbError(existingDrawError, "Failed to check existing draw");

    if (existingDraw) {
      throw new ApiError(409, `A draw already exists for ${input.drawMonth}`);
    }

    const existingRollover = await getPreviousJackpotRollover(input.drawMonth);

    const { data, error } = await supabase
      .from("monthly_draws")
      .insert({
        draw_month: input.drawMonth,
        status: "open",
        total_prize_pool: input.totalPrizePool,
        numbers_drawn: [],
        jackpot_carryover_amount: existingRollover,
        jackpot_rollover_amount: 0,
        score_min: input.scoreMin,
        score_max: input.scoreMax
      })
      .select()
      .single();

    if (error?.code === "23505") {
      throw new ApiError(409, `A draw already exists for ${input.drawMonth}`);
    }

    assertNoDbError(error, "Failed to create monthly draw");
    return data;
  },

  async listDraws() {
    const { data, error } = await supabase
      .from("monthly_draws")
      .select("*")
      .order("draw_month", { ascending: false });

    assertNoDbError(error, "Failed to fetch draws");
    return data ?? [];
  },

  async getLatestDrawWithResults() {
    const { data, error } = await supabase
      .from("monthly_draws")
      .select("*")
      .order("draw_month", { ascending: false })
      .limit(1)
      .maybeSingle();

    assertNoDbError(error, "Failed to fetch latest draw");

    if (!data) {
      return null;
    }

    const results = await getResultsForDraw(data.id);

    return {
      draw: data,
      results: results.map((result) => ({
        id: result.id,
        userId: getUserIdFromRelation(result.draw_entries),
        matchesCount: result.matches_count,
        tier: result.tier,
        prizeAmount: Number(result.prize_amount),
        matchedNumbers: coerceNumberArray(result.matched_numbers)
      }))
    };
  },

  async getUserWinnings(userId: string) {
    const { data, error } = await supabase
      .from("draw_results")
      .select(
        "id, matches_count, tier, prize_amount, matched_numbers, proof_url, verification_status, verified_by, verified_at, rejection_reason, draw_entries!inner(draw_id, user_id)"
      )
      .eq("draw_entries.user_id", userId)
      .order("calculated_at", { ascending: false });

    assertNoDbError(error, "Failed to fetch user winnings");

    const winnings = (data ?? []).map((result) => ({
      id: result.id,
      drawId: getDrawIdFromRelation(result.draw_entries),
      matchesCount: result.matches_count,
      tier: result.tier,
      prizeAmount: Number(result.prize_amount),
      matchedNumbers: coerceNumberArray(result.matched_numbers),
      proofUrl: result.proof_url ?? null,
      verificationStatus: result.verification_status ?? "pending",
      verifiedBy: result.verified_by ?? null,
      verifiedAt: result.verified_at ?? null,
      rejectionReason: result.rejection_reason ?? null
    }));

    return {
      totalAmount: Number(winnings.reduce((sum, item) => sum + item.prizeAmount, 0).toFixed(2)),
      entries: winnings
    };
  },

  async createEntry(userId: string, drawId: string) {
    const subscription = await subscriptionService.assertActiveSubscription(userId);
    const latestScores = await getLatestFiveScores(userId);

    const { data: draw, error: drawError } = await supabase
      .from("monthly_draws")
      .select("id, status")
      .eq("id", drawId)
      .maybeSingle();

    assertNoDbError(drawError, "Failed to fetch draw");

    if (!draw || draw.status !== "open") {
      throw new ApiError(400, "Draw is not open for entries");
    }

    const { data, error } = await supabase
      .from("draw_entries")
      .insert({
        draw_id: drawId,
        user_id: userId,
        subscription_id: subscription.id,
        score_snapshot: latestScores,
        entered_at: new Date().toISOString(),
        is_eligible: true
      })
      .select()
      .single();

    assertNoDbError(error, "Failed to create draw entry");
    return data;
  },

  async executeDraw(drawId: string) {
    const { data: drawData, error: drawError } = await supabase
      .from("monthly_draws")
      .select("*")
      .eq("id", drawId)
      .maybeSingle();

    assertNoDbError(drawError, "Failed to fetch draw");
    const draw = drawData as DrawRecord | null;

    if (!draw) {
      throw new ApiError(404, "Draw not found");
    }

    if (draw.status === "completed") {
      throw new ApiError(409, "Draw already executed");
    }

    await this.populateDrawEntries(drawId);

    //const drawnNumbers = generateMonthlyDrawNumbers({
      //scoreMin: Number(draw.score_min ?? 1),
      //scoreMax: Number(draw.score_max ?? 200)
    //});
    const drawnNumbers = [11, 47, 85, 171, 173];

    const { data: entries, error: entriesError } = await supabase
      .from("draw_entries")
      .select("id, user_id, score_snapshot")
      .eq("draw_id", drawId)
      .eq("is_eligible", true);

    assertNoDbError(entriesError, "Failed to fetch draw entries");

    const computation = computeDrawResults({
      drawId: draw.id,
      drawMonth: draw.draw_month,
      drawNumbers: drawnNumbers,
      basePrizePool: Number(draw.total_prize_pool),
      rolloverAmount: Number(draw.jackpot_carryover_amount ?? 0),
      entries: (entries ?? []).map((entry) => ({
        entryId: entry.id,
        userId: entry.user_id,
        scores: coerceNumberArray(entry.score_snapshot)
      }))
    });

    const resultsPayload = [
      ...computation.winnersByTier["3_match"],
      ...computation.winnersByTier["4_match"],
      ...computation.winnersByTier["5_match"]
    ].map((winner) => ({
      draw_entry_id: winner.entryId,
      matches_count: winner.matches,
      tier: winner.tier,
      prize_amount: winner.prizeAmount,
      matched_numbers: winner.matchedNumbers,
      score_snapshot: winner.scoreSnapshot
    }));

    if (resultsPayload.length > 0) {
      const { error: resultsError } = await supabase.from("draw_results").insert(resultsPayload);
      assertNoDbError(resultsError, "Failed to persist draw results");
    }

    const { data: updatedDraw, error: updateDrawError } = await supabase
      .from("monthly_draws")
      .update({
        numbers_drawn: drawnNumbers,
        status: "completed",
        jackpot_rollover_amount: computation.rollover.amount,
        jackpot_payout_amount: computation.prizePools.tier5Pool,
        executed_at: new Date().toISOString()
      })
      .eq("id", drawId)
      .select()
      .single();

    assertNoDbError(updateDrawError, "Failed to finalize draw");

    return {
      ...formatExecutionResponse(drawId, drawnNumbers, computation),
      draw: updatedDraw
    };
  },

  async getDrawResults(drawId: string) {
    return getResultsForDraw(drawId);
  }
};
