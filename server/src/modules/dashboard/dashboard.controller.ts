import { Request, Response } from "express";
import { dashboardService } from "./dashboard.service.js";

export const dashboardController = {
  async user(req: Request, res: Response) {
    const dashboard = await dashboardService.getUserDashboard(req.user!.id);
    res.status(200).json(dashboard);
  },

  async admin(_req: Request, res: Response) {
    const dashboard = await dashboardService.getAdminDashboard();
    res.status(200).json(dashboard);
  }
};
