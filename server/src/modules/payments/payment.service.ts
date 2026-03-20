import { subscriptionService } from "../subscriptions/subscription.service.js";
import { charityService } from "../charity/charity.service.js";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const paymentService = {
  async mockCheckout(userId: string, planId: string) {
    const charityPreference = await charityService.getPreference(userId);
    const charityPercent = Number(charityPreference?.contribution_percent ?? 10);

    await sleep(1500);

    const { subscription, payment } = await subscriptionService.createSubscription({
      userId,
      planId,
      charityPercent
    });
    const activeSubscription = await subscriptionService.getActiveSubscription(userId);

    return {
      success: true,
      subscription: activeSubscription ?? subscription,
      payment
    };
  }
};
