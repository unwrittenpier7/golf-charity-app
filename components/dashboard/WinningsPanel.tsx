"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { authStore } from "@/lib/auth";
import { ApiClientError, uploadWinnerProof } from "@/lib/api";
import { WinningsSummary } from "@/types/api";

const statusLabel: Record<"pending" | "approved" | "rejected", string> = {
  pending: "Awaiting verification",
  approved: "Verified",
  rejected: "Rejected"
};

export function WinningsPanel({
  winnings,
  onProofUploaded
}: {
  winnings: WinningsSummary;
  onProofUploaded: (
    drawResultId: string,
    update: {
      proofUrl: string | null;
      verificationStatus: "pending" | "approved" | "rejected";
      rejectionReason: string | null;
      verifiedBy: string | null;
      verifiedAt: string | null;
    }
  ) => void;
}) {
  const router = useRouter();
  const [proofInputs, setProofInputs] = useState<Record<string, string>>({});
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleUpload = async (drawResultId: string) => {
    const proofUrl = proofInputs[drawResultId]?.trim();
    if (!proofUrl) {
      setMessage("Please enter a proof URL.");
      return;
    }

    try {
      setLoadingId(drawResultId);
      setMessage(null);
      const response = await uploadWinnerProof(drawResultId, proofUrl);
      onProofUploaded(drawResultId, {
        proofUrl: response.winner.proof_url,
        verificationStatus: response.winner.verification_status,
        rejectionReason: response.winner.rejection_reason,
        verifiedBy: response.winner.verified_by,
        verifiedAt: response.winner.verified_at
      });
      setMessage("Proof uploaded successfully.");
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        authStore.clearSession();
        router.replace("/login");
        return;
      }
      setMessage(error instanceof Error ? error.message : "Failed to upload proof");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Winnings verification</h2>
          <p className="mt-2 text-sm text-ink/58">
            Submit proof for any winning entry that still needs review.
          </p>
        </div>
        <p className="text-sm text-ink/58">${winnings.totalAmount.toFixed(2)} total</p>
      </div>

      {message ? <p className="mt-4 text-sm text-ink/60">{message}</p> : null}

      <div className="mt-5 space-y-4">
        {winnings.entries.length === 0 ? (
          <div className="rounded-[22px] border border-dashed border-ink/10 bg-white px-4 py-6 text-sm text-ink/55">
            No winnings to verify yet.
          </div>
        ) : null}

        {winnings.entries.map((entry) => (
          <div key={entry.id} className="rounded-[24px] border border-ink/8 bg-white p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm text-ink/48">{entry.tier}</p>
                <p className="mt-1 font-display text-2xl font-bold">
                  ${entry.prizeAmount.toFixed(2)}
                </p>
                <p className="mt-2 text-sm text-ink/60">
                  Status: {statusLabel[entry.verificationStatus]}
                </p>
                {entry.rejectionReason ? (
                  <p className="mt-1 text-sm text-coral">Reason: {entry.rejectionReason}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {entry.matchedNumbers.map((value) => (
                  <span
                    key={`${entry.id}-${value}`}
                    className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-ink/75"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </div>

            {entry.proofUrl ? (
              <a
                href={entry.proofUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex text-sm font-semibold text-sea"
              >
                View uploaded proof
              </a>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                <Input
                  label="Proof URL"
                  placeholder="https://example.com/proof"
                  value={proofInputs[entry.id] ?? ""}
                  onChange={(event) =>
                    setProofInputs((current) => ({
                      ...current,
                      [entry.id]: event.target.value
                    }))
                  }
                />
                <div className="flex items-end">
                  <Button
                    onClick={() => void handleUpload(entry.id)}
                    disabled={loadingId === entry.id}
                    fullWidth
                  >
                    {loadingId === entry.id ? "Uploading..." : "Upload Proof"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
