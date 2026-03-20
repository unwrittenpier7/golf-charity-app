import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireAdmin, requireUser } from "../../middleware/requireRole.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { validate } from "../../middleware/validate.js";
import { winnerController } from "./winner.controller.js";
import { adminUpdateWinnerSchema, uploadProofSchema } from "./winner.validation.js";

export const winnerRouter = Router();

winnerRouter.get("/verify/:drawId", authenticate, requireUser, asyncHandler(winnerController.verify));
winnerRouter.post(
  "/:drawResultId/proof",
  authenticate,
  requireUser,
  validate(uploadProofSchema),
  asyncHandler(winnerController.uploadProof)
);
winnerRouter.get("/admin/all", authenticate, requireAdmin, asyncHandler(winnerController.listAll));
winnerRouter.patch(
  "/admin/:drawResultId",
  authenticate,
  requireAdmin,
  validate(adminUpdateWinnerSchema),
  asyncHandler(winnerController.updateStatus)
);
