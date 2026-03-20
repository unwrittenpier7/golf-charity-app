import { z } from "zod";

export const createScoreSchema = z.object({
  body: z.object({
    score: z.number().int().positive().max(200),
    playedAt: z.string().date()
  }),
  params: z.object({}),
  query: z.object({})
});
