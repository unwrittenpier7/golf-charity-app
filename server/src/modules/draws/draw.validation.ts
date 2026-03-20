import { z } from "zod";

export const createDrawSchema = z.object({
  body: z
    .object({
      drawMonth: z.string().date(),
      totalPrizePool: z.number().positive(),
      scoreMin: z.number().int().positive(),
      scoreMax: z.number().int().positive()
    })
    .refine((body) => body.scoreMax > body.scoreMin, {
      message: "scoreMax must be greater than scoreMin",
      path: ["scoreMax"]
    }),
  params: z.object({}),
  query: z.object({})
});

export const createDrawEntrySchema = z.object({
  body: z.object({}),
  params: z.object({
    drawId: z.string().uuid()
  }),
  query: z.object({})
});

export const executeDrawSchema = z.object({
  body: z.object({}),
  params: z.object({
    drawId: z.string().uuid()
  }),
  query: z.object({})
});
