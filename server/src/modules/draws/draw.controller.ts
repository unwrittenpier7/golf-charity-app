import { Request, Response } from "express";
import { drawService } from "./draw.service.js";

export const drawController = {
  async createDraw(req: Request, res: Response) {
    const draw = await drawService.createMonthlyDraw(req.body);
    res.status(201).json({ draw });
  },

  async list(_req: Request, res: Response) {
    const draws = await drawService.listDraws();
    res.status(200).json({ draws });
  },

  async latest(_req: Request, res: Response) {
    const latestDraw = await drawService.getLatestDrawWithResults();
    res.status(200).json({ latestDraw });
  },

  async createEntry(req: Request, res: Response) {
    const entry = await drawService.createEntry(req.user!.id, req.params.drawId);
    res.status(201).json({ entry });
  },

  async execute(req: Request, res: Response) {
    const result = await drawService.executeDraw(req.params.drawId);
    res.status(200).json(result);
  },

  async results(req: Request, res: Response) {
    const results = await drawService.getDrawResults(req.params.drawId);
    res.status(200).json({ results });
  }
};
