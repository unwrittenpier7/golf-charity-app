import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { requireAdmin, requireUser } from "../../middleware/requireRole.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { dashboardController } from "./dashboard.controller.js";

export const dashboardRouter = Router();

dashboardRouter.get("/user", authenticate, requireUser, asyncHandler(dashboardController.user));
dashboardRouter.get("/admin", authenticate, requireAdmin, asyncHandler(dashboardController.admin));
