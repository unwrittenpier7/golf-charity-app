import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireActiveSubscription } from "../../middleware/requireActiveSubscription.js";
import { requireAdmin, requireUser } from "../../middleware/requireRole.js";
import { validate } from "../../middleware/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { drawController } from "./draw.controller.js";
import { createDrawEntrySchema, createDrawSchema, executeDrawSchema } from "./draw.validation.js";

export const drawRouter = Router();

drawRouter.get("/", asyncHandler(drawController.list));
drawRouter.get("/latest", asyncHandler(drawController.latest));
drawRouter.get("/:drawId/results", asyncHandler(drawController.results));

drawRouter.post(
  "/",
  authenticate,
  requireAdmin,
  validate(createDrawSchema),
  asyncHandler(drawController.createDraw)
);

drawRouter.post(
  "/:drawId/entries",
  authenticate,
  requireUser,
  requireActiveSubscription,
  validate(createDrawEntrySchema),
  asyncHandler(drawController.createEntry)
);

drawRouter.post(
  "/:drawId/execute",
  authenticate,
  requireAdmin,
  validate(executeDrawSchema),
  asyncHandler(drawController.execute)
);
