import { z } from "zod";

export const checkoutSchema = z.object({
  body: z.object({
    planId: z.string().uuid()
  }),
  params: z.object({}),
  query: z.object({})
});
