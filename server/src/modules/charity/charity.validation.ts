import { z } from "zod";

export const upsertCharityPreferenceSchema = z.object({
  body: z.object({
    charityId: z.string().uuid(),
    contributionPercent: z.number().min(10).max(100)
  }),
  params: z.object({}),
  query: z.object({})
});
