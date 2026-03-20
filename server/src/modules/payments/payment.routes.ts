import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireUser } from "../../middleware/requireRole.js";
import { validate } from "../../middleware/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { paymentController } from "./payment.controller.js";
import { checkoutSchema } from "./payment.validation.js";

export const paymentRouter = Router();

paymentRouter.post(
  "/checkout",
  authenticate,
  requireUser,
  validate(checkoutSchema),
  asyncHandler(paymentController.checkout)
);
