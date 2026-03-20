import { z } from "zod";

export const uploadProofSchema = z.object({
  body: z.object({
    proof_url: z.string().url()
  }),
  params: z.object({
    drawResultId: z.string().uuid()
  }),
  query: z.object({})
});

export const adminUpdateWinnerSchema = z
  .object({
    body: z
      .object({
        status: z.enum(["approved", "rejected"]),
        rejection_reason: z.string().trim().max(1000).optional()
      })
      .superRefine((body, ctx) => {
        if (body.status === "rejected" && !body.rejection_reason) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "rejection_reason is required when rejecting a winner",
            path: ["rejection_reason"]
          });
        }
      }),
    params: z.object({
      drawResultId: z.string().uuid()
    }),
    query: z.object({})
  });
