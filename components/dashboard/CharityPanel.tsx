"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { authStore } from "@/lib/auth";
import { ApiClientError, saveCharityPreference } from "@/lib/api";
import { Charity } from "@/types/api";

export function CharityPanel({ charities }: { charities: Charity[] }) {
  const [message, setMessage] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    try {
      await saveCharityPreference({
        charityId: String(formData.get("charityId")),
        contributionPercent: Number(formData.get("contributionPercent"))
      });
      setMessage("Preference saved. You can sync the current selection from the API next.");
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        authStore.clearSession();
        router.replace("/login");
        return;
      }
      setMessage(error instanceof Error ? error.message : "Unable to save preference");
    }
  }

  return (
    <Card className="p-5">
      <h2 className="font-display text-2xl font-bold">Charity allocation</h2>
      <p className="mt-2 text-sm text-ink/58">
        Keep giving visible. Members choose an organization and set their contribution percentage.
      </p>
      <form action={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-[1fr_180px_auto]">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-ink/75">Charity</span>
          <select
            name="charityId"
            className="rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none focus:border-sea"
            required
          >
            {charities.map((charity) => (
              <option key={charity.id} value={charity.id}>
                {charity.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-ink/75">Contribution %</span>
          <input
            name="contributionPercent"
            type="number"
            min={10}
            max={100}
            defaultValue={10}
            className="rounded-2xl border border-ink/10 bg-white px-4 py-3 outline-none focus:border-sea"
            required
          />
        </label>
        <div className="flex items-end">
          <Button type="submit" fullWidth>
            Save
          </Button>
        </div>
      </form>
      {message ? <p className="mt-3 text-sm text-ink/58">{message}</p> : null}
    </Card>
  );
}
