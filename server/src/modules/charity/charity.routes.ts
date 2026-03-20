import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireUser } from "../../middleware/requireRole.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate } from "../../middleware/validate.js";
import { charityController } from "./charity.controller.js";
import { upsertCharityPreferenceSchema } from "./charity.validation.js";

export const charityRouter = Router();

charityRouter.get("/", asyncHandler(charityController.list));
charityRouter.get("/preference", authenticate, requireUser, asyncHandler(charityController.getPreference));
charityRouter.put(
  "/preference",
  authenticate,
  requireUser,
  validate(upsertCharityPreferenceSchema),
  asyncHandler(charityController.upsertPreference)
);
