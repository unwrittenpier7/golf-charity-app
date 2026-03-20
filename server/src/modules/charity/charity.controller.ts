import { Request, Response } from "express";
import { charityService } from "./charity.service.js";

export const charityController = {
  async list(_req: Request, res: Response) {
    const charities = await charityService.listCharities();
    res.status(200).json({ charities });
  },

  async getPreference(req: Request, res: Response) {
    const preference = await charityService.getPreference(req.user!.id);
    res.status(200).json({ preference });
  },

  async upsertPreference(req: Request, res: Response) {
    const preference = await charityService.upsertPreference(req.user!.id, req.body);
    res.status(200).json({ preference });
  }
};
