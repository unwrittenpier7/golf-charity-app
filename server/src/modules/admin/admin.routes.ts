import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireAdmin } from "../../middleware/requireRole.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate } from "../../middleware/validate.js";
import { winnerController } from "../winners/winner.controller.js";
import { adminUpdateWinnerSchema } from "../winners/winner.validation.js";

export const adminRouter = Router();

adminRouter.get("/winners", authenticate, requireAdmin, asyncHandler(winnerController.listAll));
adminRouter.patch(
  "/winners/:drawResultId",
  authenticate,
  requireAdmin,
  validate(adminUpdateWinnerSchema),
  asyncHandler(winnerController.updateStatus)
);
