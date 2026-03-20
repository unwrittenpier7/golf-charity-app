import { Request, Response } from "express";
import { scoreService } from "./score.service.js";

export const scoreController = {
  async list(req: Request, res: Response) {
    const scores = await scoreService.listUserScores(req.user!.id);
    res.status(200).json({ scores });
  },

  async create(req: Request, res: Response) {
    const score = await scoreService.addScore(req.user!.id, req.body);
    res.status(201).json({ score });
  }
};
