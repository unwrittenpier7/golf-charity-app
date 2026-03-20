import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireActiveSubscription } from "../../middleware/requireActiveSubscription.js";
import { requireUser } from "../../middleware/requireRole.js";
import { validate } from "../../middleware/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { scoreController } from "./score.controller.js";
import { createScoreSchema } from "./score.validation.js";

export const scoreRouter = Router();

scoreRouter.use(authenticate, requireUser, requireActiveSubscription);
scoreRouter.get("/", asyncHandler(scoreController.list));
scoreRouter.post("/", validate(createScoreSchema), asyncHandler(scoreController.create));
