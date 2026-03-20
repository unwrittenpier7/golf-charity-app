import { z } from "zod";

export const createSubscriptionSchema = z.object({
  body: z.object({
    planId: z.string().uuid(),
    charityPercent: z.number().min(10).max(100)
  }),
  params: z.object({}),
  query: z.object({})
});

export const cancelSubscriptionSchema = z.object({
  body: z.object({}),
  params: z.object({
    subscriptionId: z.string().uuid()
  }),
  query: z.object({})
});
