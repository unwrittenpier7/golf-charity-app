"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { authStore } from "@/lib/auth";
import { ApiClientError, fetchAdminWinners, updateWinnerVerification } from "@/lib/api";
import { WinnerVerificationRecord } from "@/types/api";

type Filter = "all" | "pending" | "approved" | "rejected";

export function WinnerVerificationPanel() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [winners, setWinners] = useState<WinnerVerificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [rejectionInputs, setRejectionInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setMessage(null);
        const data = await fetchAdminWinners(filter === "all" ? undefined : filter);
        setWinners(data);
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 401) {
          authStore.clearSession();
          router.replace("/login");
          return;
        }
        if (error instanceof ApiClientError && error.status === 403) {
          setMessage("Admin only");
          return;
        }
        setMessage(error instanceof Error ? error.message : "Failed to load winners");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [filter, router]);

  const handleDecision = async (
    winner: WinnerVerificationRecord,
    status: "approved" | "rejected"
  ) => {
    try {
      setMessage(null);
      const response = await updateWinnerVerification(winner.id, {
        status,
        rejection_reason: status === "rejected" ? rejectionInputs[winner.id] : undefined
      });
      setWinners((current) =>
        current.map((item) => (item.id === winner.id ? { ...item, ...response.winner } : item))
      );
      setMessage(`Winner ${status}.`);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        authStore.clearSession();
        router.replace("/login");
        return;
      }
      if (error instanceof ApiClientError && error.status === 403) {
        setMessage("Admin only");
        return;
      }
      setMessage(error instanceof Error ? error.message : "Failed to update winner");
    }
  };

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Winner verification</h2>
          <p className="mt-2 text-sm text-ink/58">
            Review submitted proof and approve or reject payouts.
          </p>
        </div>
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value as Filter)}
          className="rounded-full border border-ink/10 bg-white px-4 py-2 text-sm"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {message ? <p className="mt-4 text-sm text-ink/60">{message}</p> : null}

      <div className="mt-5 space-y-4">
        {loading ? <p className="text-sm text-ink/55">Loading winners...</p> : null}
        {!loading && winners.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-ink/10 bg-white px-4 py-6 text-sm text-ink/55">
            No winners found for this filter.
          </div>
        ) : null}

        {winners.map((winner) => {
          const user = winner.draw_entries?.users;
          return (
            <div key={winner.id} className="rounded-[24px] bg-paper p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm text-ink/48">
                    {user?.first_name} {user?.last_name} · {user?.email}
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold">
                    ${Number(winner.prize_amount).toFixed(2)}
                  </p>
                  <p className="mt-1 text-sm text-ink/60">
                    {winner.tier} · {winner.verification_status}
                  </p>
                  {winner.rejection_reason ? (
                    <p className="mt-1 text-sm text-coral">Reason: {winner.rejection_reason}</p>
                  ) : null}
                </div>
                {winner.proof_url ? (
                  <a
                    href={winner.proof_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold text-sea"
                  >
                    View proof
                  </a>
                ) : (
                  <span className="text-sm text-ink/45">No proof uploaded</span>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                <Input
                  label="Rejection reason"
                  placeholder="Required if rejecting"
                  value={rejectionInputs[winner.id] ?? ""}
                  onChange={(event) =>
                    setRejectionInputs((current) => ({
                      ...current,
                      [winner.id]: event.target.value
                    }))
                  }
                />
                <div className="flex items-end">
                  <Button onClick={() => void handleDecision(winner, "approved")} fullWidth>
                    Approve
                  </Button>
                </div>
                <div className="flex items-end">
                  <Button
                    variant="secondary"
                    onClick={() => void handleDecision(winner, "rejected")}
                    fullWidth
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
