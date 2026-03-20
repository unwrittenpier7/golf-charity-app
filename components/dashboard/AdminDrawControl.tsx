"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { authStore } from "@/lib/auth";
import { ApiClientError, createDraw, executeDraw } from "@/lib/api";
import { CreateDrawPayload, DrawExecutionResponse, LatestDraw } from "@/types/api";

export function AdminDrawControl({
  latestDraw,
  onExecuted,
  onCreated
}: {
  latestDraw: LatestDraw | null;
  onExecuted: (result: DrawExecutionResponse) => void;
  onCreated: () => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [result, setResult] = useState<DrawExecutionResponse | null>(null);
  const [totalPrizePool, setTotalPrizePool] = useState("10000");

  const isCompleted = latestDraw?.draw.status === "completed";
  const isDisabled = loading || !latestDraw || isCompleted;
  const helperMessage = !latestDraw
    ? "No draw is available yet. Create a monthly draw first before executing it."
    : isCompleted
      ? "This draw has already been completed."
      : "Ready to execute the latest available draw.";

  const buildNextMonthPayload = (): CreateDrawPayload => {
    const baseDate = latestDraw?.draw.draw_month
      ? new Date(latestDraw.draw.draw_month)
      : new Date();
    const nextMonth = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 1);

    return {
      drawMonth: nextMonth.toISOString().slice(0, 10),
      totalPrizePool: Number(totalPrizePool),
      scoreMin: 1,
      scoreMax: 200
    };
  };

  const handleCreateDraw = async () => {
    if (!Number.isFinite(Number(totalPrizePool)) || Number(totalPrizePool) <= 0) {
      setError("Please enter a valid prize pool amount");
      setSuccess(null);
      return;
    }

    try {
      setCreating(true);
      setError(null);
      setSuccess(null);
      await createDraw(buildNextMonthPayload());
      setSuccess("Draw created successfully");
      onCreated();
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
      setError(err instanceof Error ? err.message : "Failed to create draw");
    } finally {
      setCreating(false);
    }
  };

  const handleExecute = async () => {
    if (!latestDraw?.draw.id || isCompleted) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      const response = await executeDraw(latestDraw.draw.id);
      setResult(response);
      onExecuted(response);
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
      setError(err instanceof Error ? err.message : "Failed to execute draw");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="mb-3 text-lg font-semibold text-ink">Draw control</h2>
          <p className="text-sm text-ink/60">
            Create the next monthly draw, then execute it once participants are ready.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="secondary" onClick={handleCreateDraw} disabled={creating}>
            {creating ? "Creating..." : "Create New Draw"}
          </Button>
          <Button onClick={handleExecute} disabled={isDisabled}>
            {loading ? "Executing..." : isCompleted ? "Draw completed" : "Execute Draw"}
          </Button>
        </div>
      </div>

      <div className="mt-4 max-w-sm">
        <Input
          label="Prize pool"
          type="number"
          min="1"
          step="0.01"
          value={totalPrizePool}
          onChange={(event) => setTotalPrizePool(event.target.value)}
        />
      </div>

      <p className="mt-4 text-sm text-ink/55">{helperMessage}</p>

      {success ? <p className="mt-4 text-sm text-green-600">{success}</p> : null}
      {error ? <p className="mt-4 text-sm text-red-500">{error}</p> : null}

      {latestDraw ? (
        <div className="mt-4 rounded-2xl bg-paper p-5 text-sm text-ink/66 shadow-md">
          <p>Draw month: {latestDraw.draw.draw_month}</p>
          <p className="mt-1">Status: {latestDraw.draw.status}</p>
          <p className="mt-1">Prize pool: ${Number(latestDraw.draw.total_prize_pool).toFixed(2)}</p>
        </div>
      ) : null}

      {result ? (
        <div className="mt-6 space-y-4">
          <div>
            <p className="mb-3 text-lg font-semibold text-ink">Draw numbers</p>
            <div className="flex flex-wrap gap-2">
              {result.numbers.map((value) => (
                <span key={value} className="rounded-full bg-mist px-3 py-1 text-xs font-semibold">
                  {value}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-5 shadow-md">
              <p className="text-sm text-ink/48">5-match pool</p>
              <p className="mt-2 font-display text-2xl font-bold">
                ${result.summary.prizeDistribution["5_match"].toFixed(2)}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-md">
              <p className="text-sm text-ink/48">4-match pool</p>
              <p className="mt-2 font-display text-2xl font-bold">
                ${result.summary.prizeDistribution["4_match"].toFixed(2)}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-md">
              <p className="text-sm text-ink/48">3-match pool</p>
              <p className="mt-2 font-display text-2xl font-bold">
                ${result.summary.prizeDistribution["3_match"].toFixed(2)}
              </p>
            </div>
          </div>

          <div>
            <p className="mb-3 text-lg font-semibold text-ink">Winners</p>
            <div className="space-y-3">
              {result.winners.length === 0 ? (
                <p className="rounded-2xl bg-white p-5 text-sm text-ink/60 shadow-md">
                  No winners for this draw.
                </p>
              ) : (
                result.winners.map((winner) => (
                  <div key={winner.entryId} className="rounded-2xl bg-white p-5 shadow-md">
                    <p className="text-sm text-ink/48">
                      {winner.tier} · User {winner.userId}
                    </p>
                    <p className="mt-2 font-display text-xl font-bold">
                      ${winner.prizeAmount.toFixed(2)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
