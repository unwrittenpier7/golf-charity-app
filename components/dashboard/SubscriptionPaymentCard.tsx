"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { authStore } from "@/lib/auth";
import { ApiClientError, mockCheckout } from "@/lib/api";
import { Subscription, SubscriptionPlan } from "@/types/api";

export function SubscriptionPaymentCard({
  subscription,
  plans,
  onActivated
}: {
  subscription: Subscription | null;
  plans: SubscriptionPlan[];
  onActivated: (subscription: Subscription) => void;
}) {
  const router = useRouter();
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [showGateway, setShowGateway] = useState(false);

  useEffect(() => {
    if (!selectedPlanId && plans[0]?.id) {
      setSelectedPlanId(plans[0].id);
    }
  }, [plans, selectedPlanId]);

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.id === selectedPlanId) ?? null,
    [plans, selectedPlanId]
  );

  const isActive = subscription?.status === "active";

  const handleCheckout = async () => {
    if (!selectedPlanId) {
      setMessage("Please select a plan.");
      return;
    }

    try {
      setLoading(true);
      setMessage(null);
      const response = await mockCheckout(selectedPlanId);
      setMessage("Payment successful. Subscription activated.");
      setShowGateway(false);
      onActivated(response.subscription);
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        authStore.clearSession();
        router.replace("/login");
        return;
      }
      setMessage(error instanceof Error ? error.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Subscription</h2>
          <p className="mt-2 text-sm text-ink/58">
            {isActive
              ? `Active until ${subscription?.ends_at ?? ""}`
              : "Choose a plan to unlock scores and draw participation."}
          </p>
        </div>
        <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-ink/75">
          {isActive ? "Active" : "Inactive"}
        </span>
      </div>

      {!isActive ? (
        <div className="mt-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {plans.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlanId(plan.id)}
                className={`rounded-[22px] border px-4 py-4 text-left transition ${
                  selectedPlanId === plan.id
                    ? "border-sea bg-mist"
                    : "border-ink/8 bg-white hover:border-ink/18"
                }`}
              >
                <p className="font-display text-xl font-bold">{plan.name}</p>
                <p className="mt-1 text-sm text-ink/58">{plan.billing_interval}</p>
                <p className="mt-3 text-sm font-semibold text-ink/72">
                  ${Number(plan.amount).toFixed(2)} {plan.currency}
                </p>
              </button>
            ))}
          </div>

          <Button onClick={() => setShowGateway(true)} disabled={!selectedPlan}>
            Proceed to Payment
          </Button>
        </div>
      ) : null}

      {message ? <p className="mt-4 text-sm text-ink/60">{message}</p> : null}

      {showGateway && selectedPlan ? (
        <div className="mt-5 rounded-[24px] bg-paper p-5">
          <p className="text-sm uppercase tracking-[0.22em] text-ink/45">Mock Payment Gateway</p>
          <h3 className="mt-3 font-display text-2xl font-bold">{selectedPlan.name}</h3>
          <p className="mt-2 text-sm text-ink/60">
            This simulates a Stripe checkout flow and activates the subscription on success.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button onClick={() => void handleCheckout()} disabled={loading}>
              {loading ? "Processing payment..." : "Pay Now"}
            </Button>
            <Button variant="ghost" onClick={() => setShowGateway(false)} disabled={loading}>
              Cancel
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
