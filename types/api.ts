export type User = {
  id: string;
  role: "user" | "admin";
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type Subscription = {
  id: string;
  status: string;
  ends_at: string;
  starts_at?: string;
  subscription_plans?: {
    id?: string;
    name?: string;
    billing_interval?: string;
    amount?: number;
  };
};

export type SubscriptionPlan = {
  id: string;
  name: string;
  billing_interval: "monthly" | "yearly";
  amount: number;
  currency: string;
};

export type ScoreEntry = {
  id: string;
  score: number;
  played_at: string;
};

export type Charity = {
  id: string;
  name: string;
  registration_number?: string;
};

export type DrawResult = {
  id: string;
  matches_count: number;
  tier: string;
  prize_amount: number;
  matched_numbers?: number[];
};

export type LatestDrawResult = {
  id: string;
  userId?: string;
  matchesCount: number;
  tier: string;
  prizeAmount: number;
  matchedNumbers: number[];
};

export type LatestDraw = {
  draw: {
    id: string;
    draw_month: string;
    status: string;
    numbers_drawn: number[];
    total_prize_pool: number;
    jackpot_rollover_amount?: number;
  };
  results: LatestDrawResult[];
};

export type WinningsSummary = {
  totalAmount: number;
  entries: Array<{
    id: string;
    drawId: string;
    matchesCount: number;
    tier: string;
    prizeAmount: number;
    matchedNumbers: number[];
    proofUrl: string | null;
    verificationStatus: "pending" | "approved" | "rejected";
    verifiedBy: string | null;
    verifiedAt: string | null;
    rejectionReason: string | null;
  }>;
};

export type CharityPreference = {
  id: string;
  contribution_percent: number;
  charities?: Charity;
};

export type UserDashboardResponse = {
  subscription: Subscription | null;
  scores: ScoreEntry[];
  charityPreference: CharityPreference | null;
  winnings: WinningsSummary;
  latestDraw: LatestDraw | null;
};

export type AdminDashboardResponse = {
  totalUsers: number;
  totalPrizePool: number;
  charityTotals: Array<{
    charityId: string;
    name: string;
    amount: number;
  }>;
  drawStats: {
    totalDraws: number;
    completedDraws: number;
    totalParticipants: number;
    jackpotCarryover: number;
  };
  latestDraw: LatestDraw | null;
  drawHistory: Array<{
    id: string;
    draw_month: string;
    status: string;
    total_prize_pool: number;
    jackpot_rollover_amount?: number;
  }>;
};

export type WinnerVerificationRecord = {
  id: string;
  matches_count: number;
  tier: string;
  prize_amount: number;
  proof_url: string | null;
  verification_status: "pending" | "approved" | "rejected";
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  calculated_at?: string;
  draw_entries?: {
    draw_id: string;
    user_id: string;
    users?: {
      id: string;
      email: string;
      first_name?: string;
      last_name?: string;
    };
  };
};

export type MockCheckoutResponse = {
  success: true;
  subscription: Subscription;
  payment: {
    id: string;
    status: string;
    amount: number;
    paid_at?: string;
  };
};

export type DrawExecutionResponse = {
  drawId: string;
  numbers: number[];
  winners: Array<{
    entryId: string;
    userId: string;
    tier: string;
    matches: number;
    matchedNumbers: number[];
    prizeAmount: number;
  }>;
  summary: {
    totalParticipants: number;
    winnersByTier: {
      "5_match": number;
      "4_match": number;
      "3_match": number;
    };
    prizeDistribution: {
      "5_match": number;
      "4_match": number;
      "3_match": number;
      rolloverAmount: number;
    };
  };
  invalidEntries?: Array<{
    entryId: string;
    userId: string;
    reason: string;
  }>;
  draw?: {
    id: string;
    status: string;
  };
};

export type CreateDrawPayload = {
  drawMonth: string;
  totalPrizePool: number;
  scoreMin: number;
  scoreMax: number;
};
