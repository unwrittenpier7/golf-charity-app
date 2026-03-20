import { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError.js";
import { drawService } from "./draw.service.js";

const getRouteParam = (value: string | string[] | undefined, name: string) => {
  if (typeof value !== "string") {
    throw new ApiError(400, `Invalid ${name}`);
  }

  return value;
};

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
    const entry = await drawService.createEntry(req.user!.id, getRouteParam(req.params.drawId, "drawId"));
    res.status(201).json({ entry });
  },

  async execute(req: Request, res: Response) {
    const result = await drawService.executeDraw(getRouteParam(req.params.drawId, "drawId"));
    res.status(200).json(result);
  },

  async results(req: Request, res: Response) {
    const results = await drawService.getDrawResults(getRouteParam(req.params.drawId, "drawId"));
    res.status(200).json({ results });
  }
};
