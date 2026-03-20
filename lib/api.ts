import {
  AdminDashboardResponse,
  AuthResponse,
  Charity,
  CreateDrawPayload,
  DrawExecutionResponse,
  DrawResult,
  LatestDraw,
  MockCheckoutResponse,
  ScoreEntry,
  SubscriptionPlan,
  UserDashboardResponse,
  WinnerVerificationRecord
} from "@/types/api";
import { authStore } from "@/lib/auth";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api";

export class ApiClientError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = authStore.getToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {})
    },
    cache: "no-store"
  });

  if (!response.ok) {
    let message = "Request failed";
    try {
      const data = await response.json();
      message = data.message ?? message;
    } catch {}
    if (response.status === 401) {
      authStore.clearSession();
    }
    throw new ApiClientError(response.status, message);
  }

  return response.json();
}

export const loginUser = (payload: { email: string; password: string }) =>
  request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const registerUser = (payload: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}) =>
  request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const fetchScores = async () => request<{ scores: ScoreEntry[] }>("/scores").then((data) => data.scores);

export const fetchSubscriptionPlans = async () =>
  request<{ plans: SubscriptionPlan[] }>("/subscriptions/plans").then((data) => data.plans);

export const createScore = (payload: { score: number; playedAt: string }) =>
  request("/scores", {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const fetchCharities = async () =>
  request<{ charities: Charity[] }>("/charities").then((data) => data.charities);

export const saveCharityPreference = (payload: {
  charityId: string;
  contributionPercent: number;
}) =>
  request("/charities/preference", {
    method: "PUT",
    body: JSON.stringify(payload)
  });

export const fetchDrawResults = async (drawId: string) =>
  request<{ results: DrawResult[] }>(`/draws/${drawId}/results`).then((data) => data.results);

export const fetchLatestDraw = async () =>
  request<{ latestDraw: LatestDraw | null }>("/draws/latest").then((data) => data.latestDraw);

export const executeDraw = async (drawId: string) =>
  request<DrawExecutionResponse>(`/draws/${drawId}/execute`, {
    method: "POST",
    body: JSON.stringify({})
  });

export const createDraw = async (payload: CreateDrawPayload) =>
  request<{ draw: LatestDraw["draw"] }>("/draws", {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const fetchUserDashboard = async () => request<UserDashboardResponse>("/dashboard/user");

export const fetchAdminDashboard = async () => request<AdminDashboardResponse>("/dashboard/admin");

export const mockCheckout = async (planId: string) =>
  request<MockCheckoutResponse>("/payments/checkout", {
    method: "POST",
    body: JSON.stringify({ planId })
  });

export const uploadWinnerProof = async (drawResultId: string, proof_url: string) =>
  request<{ winner: WinnerVerificationRecord }>(`/winners/${drawResultId}/proof`, {
    method: "POST",
    body: JSON.stringify({ proof_url })
  });

export const fetchAdminWinners = async (status?: "pending" | "approved" | "rejected") =>
  request<{ winners: WinnerVerificationRecord[] }>(
    `/admin/winners${status ? `?status=${status}` : ""}`
  ).then((data) => data.winners);

export const updateWinnerVerification = async (
  drawResultId: string,
  payload: { status: "approved" | "rejected"; rejection_reason?: string }
) =>
  request<{ winner: WinnerVerificationRecord }>(`/admin/winners/${drawResultId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
