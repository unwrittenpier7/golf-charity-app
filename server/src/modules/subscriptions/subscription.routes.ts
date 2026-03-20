import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireUser } from "../../middleware/requireRole.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate } from "../../middleware/validate.js";
import { subscriptionController } from "./subscription.controller.js";
import {
  cancelSubscriptionSchema,
  createSubscriptionSchema
} from "./subscription.validation.js";

export const subscriptionRouter = Router();

subscriptionRouter.get("/plans", asyncHandler(subscriptionController.listPlans));
subscriptionRouter.use(authenticate, requireUser);
subscriptionRouter.post("/", validate(createSubscriptionSchema), asyncHandler(subscriptionController.create));
subscriptionRouter.get("/active", asyncHandler(subscriptionController.getActive));
subscriptionRouter.patch(
  "/:subscriptionId/cancel",
  validate(cancelSubscriptionSchema),
  asyncHandler(subscriptionController.cancel)
);
