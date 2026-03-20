import { supabase } from "../../config/supabase.js";
import { ApiError } from "../../utils/ApiError.js";
import { assertNoDbError } from "../../utils/supabase.js";

type CreateSubscriptionInput = {
  userId: string;
  planId: string;
  charityPercent: number;
};

const addInterval = (startsAt: Date, billingInterval: "monthly" | "yearly") => {
  const next = new Date(startsAt);
  if (billingInterval === "monthly") {
    next.setMonth(next.getMonth() + 1);
  } else {
    next.setFullYear(next.getFullYear() + 1);
  }
  return next;
};

export const subscriptionService = {
  async listPlans() {
    const { data, error } = await supabase
      .from("subscription_plans")
      .select("*")
      .eq("is_active", true)
      .order("amount", { ascending: true });

    assertNoDbError(error, "Failed to fetch subscription plans");
    return data ?? [];
  },

  async createSubscription({ userId, planId, charityPercent }: CreateSubscriptionInput) {
    const { data: plan, error: planError } = await supabase
      .from("subscription_plans")
      .select("id, amount, billing_interval, is_active")
      .eq("id", planId)
      .maybeSingle();

    assertNoDbError(planError, "Failed to fetch subscription plan");

    if (!plan || !plan.is_active) {
      throw new ApiError(404, "Subscription plan not found");
    }

    const { data: existingActive, error: existingError } = await supabase
      .from("subscriptions")
      .select("id")
      .eq("user_id", userId)
      .in("status", ["active", "past_due"])
      .gt("ends_at", new Date().toISOString())
      .limit(1);

    assertNoDbError(existingError, "Failed to check existing subscriptions");

    if (existingActive && existingActive.length > 0) {
      throw new ApiError(409, "User already has an active subscription");
    }

    const startsAt = new Date();
    const endsAt = addInterval(startsAt, plan.billing_interval);

    const { data: subscription, error: subscriptionError } = await supabase
      .from("subscriptions")
      .insert({
        user_id: userId,
        plan_id: plan.id,
        status: "active",
        starts_at: startsAt.toISOString(),
        ends_at: endsAt.toISOString(),
        auto_renew: true
      })
      .select()
      .single();

    assertNoDbError(subscriptionError, "Failed to create subscription");

    const { data: payment, error: paymentError } = await supabase
      .from("payments")
      .insert({
        subscription_id: subscription.id,
        user_id: userId,
        amount: plan.amount,
        currency: "USD",
        status: "paid",
        provider_txn_ref: `mock_stripe_${Date.now()}`,
        paid_at: new Date().toISOString()
      })
      .select()
      .single();

    assertNoDbError(paymentError, "Failed to create payment");

    const charityAmount = Number((plan.amount * (charityPercent / 100)).toFixed(2));

    const { data: preference, error: preferenceError } = await supabase
      .from("charity_preferences")
      .select("charity_id")
      .eq("user_id", userId)
      .maybeSingle();

    assertNoDbError(preferenceError, "Failed to fetch charity preference");

    if (preference?.charity_id) {
      const { error: allocationError } = await supabase.from("charity_allocations").insert({
        payment_id: payment.id,
        user_id: userId,
        charity_id: preference.charity_id,
        contribution_percent: charityPercent,
        amount_allocated: charityAmount
      });

      assertNoDbError(allocationError, "Failed to allocate charity contribution");
    }

    return { subscription, payment };
  },

  async getActiveSubscription(userId: string) {
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*, subscription_plans(*)")
      .eq("user_id", userId)
      .eq("status", "active")
      .gt("ends_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    assertNoDbError(error, "Failed to fetch active subscription");
    return data;
  },

  async cancelSubscription(userId: string, subscriptionId: string) {
    const { data, error } = await supabase
      .from("subscriptions")
      .update({
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        auto_renew: false
      })
      .eq("id", subscriptionId)
      .eq("user_id", userId)
      .select()
      .maybeSingle();

    assertNoDbError(error, "Failed to cancel subscription");

    if (!data) {
      throw new ApiError(404, "Subscription not found");
    }

    return data;
  },

  async assertActiveSubscription(userId: string) {
    const subscription = await this.getActiveSubscription(userId);
    if (!subscription) {
      throw new ApiError(403, "Active subscription required");
    }
    return subscription;
  }
};
