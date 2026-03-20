"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { authStore } from "@/lib/auth";
import { ApiClientError, createScore } from "@/lib/api";
import { ScoreEntry } from "@/types/api";

export function ScorePanel({ scores }: { scores: ScoreEntry[] }) {
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    try {
      await createScore({
        score: Number(formData.get("score")),
        playedAt: String(formData.get("playedAt"))
      });
      setMessage("Score submitted. Refresh after wiring live state invalidation.");
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        authStore.clearSession();
        router.replace("/login");
        return;
      }
      setMessage(error instanceof Error ? error.message : "Unable to submit score");
    }
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Latest five scores</h2>
          <p className="mt-1 text-sm text-ink/58">Newest scores are kept automatically.</p>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <form action={handleSubmit} className="space-y-4 rounded-[24px] bg-paper p-4">
          <Input name="score" type="number" label="Score" placeholder="78" required />
          <Input name="playedAt" type="date" label="Played on" required />
          <Button type="submit" fullWidth>
            Add score
          </Button>
          {message ? <p className="text-sm text-ink/58">{message}</p> : null}
        </form>
        <div className="space-y-3">
          {scores.map((score) => (
            <div
              key={score.id}
              className="flex items-center justify-between rounded-[22px] border border-ink/8 bg-white px-4 py-3"
            >
              <div>
                <p className="text-sm text-ink/48">Recorded score</p>
                <p className="mt-1 font-display text-2xl font-bold">{score.score}</p>
              </div>
              <p className="text-sm text-ink/55">{score.played_at}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
