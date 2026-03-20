import { DRAW_NUMBER_COUNT, PRIZE_DISTRIBUTION } from "../../constants/draw.js";
import { ApiError } from "../../utils/ApiError.js";

export type DrawMatchTier = 3 | 4 | 5;

export type TierName = "3_match" | "4_match" | "5_match";

export type DrawComputationInput = {
  drawId: string;
  drawMonth: string;
  drawNumbers: number[];
  basePrizePool: number;
  rolloverAmount: number;
  entries: DrawEntrySnapshot[];
};

export type DrawEntrySnapshot = {
  entryId: string;
  userId: string;
  scores: number[];
};

export type DrawWinner = {
  entryId: string;
  userId: string;
  matches: DrawMatchTier;
  tier: TierName;
  matchedNumbers: number[];
  scoreSnapshot: number[];
  prizeAmount: number;
};

export type DrawExecutionResult = {
  drawId: string;
  drawMonth: string;
  drawNumbers: number[];
  prizePools: {
    basePrizePool: number;
    rolloverAmount: number;
    tier3Pool: number;
    tier4Pool: number;
    tier5Pool: number;
  };
  winnersByTier: Record<TierName, DrawWinner[]>;
  rollover: {
    jackpotRolledOver: boolean;
    amount: number;
  };
  invalidEntries: Array<{
    entryId: string;
    userId: string;
    reason: string;
  }>;
  summary: {
    totalEntries: number;
    validEntries: number;
    invalidEntries: number;
    totalWinners: number;
    tier3Winners: number;
    tier4Winners: number;
    tier5Winners: number;
  };
};

type RandomFn = () => number;

const roundMoney = (value: number) => Number(value.toFixed(2));

export const normalizeScoreSet = (scores: number[]) => {
  if (scores.length !== DRAW_NUMBER_COUNT) {
    throw new ApiError(400, `Exactly ${DRAW_NUMBER_COUNT} scores are required`);
  }

  return [...scores].sort((a, b) => a - b);
};

export const generateMonthlyDrawNumbers = ({
  scoreMin,
  scoreMax,
  random = Math.random
}: {
  scoreMin: number;
  scoreMax: number;
  random?: RandomFn;
}) => {
  if (scoreMin > scoreMax) {
    throw new ApiError(400, "Invalid draw score range");
  }

  const uniqueValues = scoreMax - scoreMin + 1;
  if (uniqueValues < DRAW_NUMBER_COUNT) {
    throw new ApiError(400, "Draw score range is too small to generate unique numbers");
  }

  const numbers = new Set<number>();
  while (numbers.size < DRAW_NUMBER_COUNT) {
    const nextValue = Math.floor(random() * uniqueValues) + scoreMin;
    numbers.add(nextValue);
  }

  return [...numbers].sort((a, b) => a - b);
};

const buildFrequencyMap = (values: number[]) => {
  const freq = new Map<number, number>();
  for (const value of values) {
    freq.set(value, (freq.get(value) ?? 0) + 1);
  }
  return freq;
};

export const getMatchedNumbers = (userScores: number[], drawNumbers: number[]) => {
  const userFreq = buildFrequencyMap(userScores);
  const drawFreq = buildFrequencyMap(drawNumbers);
  const matched: number[] = [];

  for (const [value, drawCount] of drawFreq.entries()) {
    const userCount = userFreq.get(value) ?? 0;
    const matches = Math.min(userCount, drawCount);
    for (let i = 0; i < matches; i += 1) {
      matched.push(value);
    }
  }

  return matched.sort((a, b) => a - b);
};

export const countMatches = (userScores: number[], drawNumbers: number[]) =>
  getMatchedNumbers(userScores, drawNumbers).length;

export const getTierName = (matches: number): TierName | null => {
  if (matches === 3) return "3_match";
  if (matches === 4) return "4_match";
  if (matches === 5) return "5_match";
  return null;
};

export const computePrizePools = (basePrizePool: number, rolloverAmount: number) => {
  const tier3Pool = roundMoney(basePrizePool * PRIZE_DISTRIBUTION[3]);
  const tier4Pool = roundMoney(basePrizePool * PRIZE_DISTRIBUTION[4]);
  const tier5Pool = roundMoney(basePrizePool * PRIZE_DISTRIBUTION[5] + rolloverAmount);

  return {
    basePrizePool: roundMoney(basePrizePool),
    rolloverAmount: roundMoney(rolloverAmount),
    tier3Pool,
    tier4Pool,
    tier5Pool
  };
};

export const computeDrawResults = ({
  drawId,
  drawMonth,
  drawNumbers,
  basePrizePool,
  rolloverAmount,
  entries
}: DrawComputationInput): DrawExecutionResult => {
  const normalizedDrawNumbers = normalizeScoreSet(drawNumbers);
  const prizePools = computePrizePools(basePrizePool, rolloverAmount);

  const winnersByTier: Record<TierName, DrawWinner[]> = {
    "3_match": [],
    "4_match": [],
    "5_match": []
  };
  const invalidEntries: DrawExecutionResult["invalidEntries"] = [];

  for (const entry of entries) {
    let scoreSnapshot: number[];
    try {
      scoreSnapshot = normalizeScoreSet(entry.scores);
    } catch {
      invalidEntries.push({
        entryId: entry.entryId,
        userId: entry.userId,
        reason: `Entry must contain exactly ${DRAW_NUMBER_COUNT} scores`
      });
      continue;
    }

    const matchedNumbers = getMatchedNumbers(scoreSnapshot, normalizedDrawNumbers);
    const matches = matchedNumbers.length;
    const tier = getTierName(matches);

    if (!tier) {
      continue;
    }

    winnersByTier[tier].push({
      entryId: entry.entryId,
      userId: entry.userId,
      matches: matches as DrawMatchTier,
      tier,
      matchedNumbers,
      scoreSnapshot,
      prizeAmount: 0
    });
  }

  const tierPoolMap: Record<TierName, number> = {
    "3_match": prizePools.tier3Pool,
    "4_match": prizePools.tier4Pool,
    "5_match": prizePools.tier5Pool
  };

  (Object.keys(winnersByTier) as TierName[]).forEach((tier) => {
    const winners = winnersByTier[tier];
    if (winners.length === 0) {
      return;
    }

    const prizeEach = roundMoney(tierPoolMap[tier] / winners.length);
    winners.forEach((winner) => {
      winner.prizeAmount = prizeEach;
    });
  });

  const jackpotRolledOver = winnersByTier["5_match"].length === 0;
  const rollover = {
    jackpotRolledOver,
    amount: jackpotRolledOver ? prizePools.tier5Pool : 0
  };

  return {
    drawId,
    drawMonth,
    drawNumbers: normalizedDrawNumbers,
    prizePools,
    winnersByTier,
    rollover,
    invalidEntries,
    summary: {
      totalEntries: entries.length,
      validEntries: entries.length - invalidEntries.length,
      invalidEntries: invalidEntries.length,
      totalWinners:
        winnersByTier["3_match"].length +
        winnersByTier["4_match"].length +
        winnersByTier["5_match"].length,
      tier3Winners: winnersByTier["3_match"].length,
      tier4Winners: winnersByTier["4_match"].length,
      tier5Winners: winnersByTier["5_match"].length
    }
  };
};
