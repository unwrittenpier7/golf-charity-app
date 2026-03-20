import { Request, Response } from "express";
import { winnerService } from "./winner.service.js";

export const winnerController = {
  async verify(req: Request, res: Response) {
    const result = await winnerService.verifyWinner(req.user!.id, req.params.drawId);
    res.status(200).json(result);
  },

  async uploadProof(req: Request, res: Response) {
    const result = await winnerService.uploadProof(
      req.user!.id,
      req.params.drawResultId,
      req.body.proof_url
    );
    res.status(200).json({ winner: result });
  },

  async listAll(req: Request, res: Response) {
    const status =
      typeof req.query.status === "string"
        ? (req.query.status as "pending" | "approved" | "rejected")
        : undefined;
    const winners = await winnerService.listAllWinners(status);
    res.status(200).json({ winners });
  },

  async updateStatus(req: Request, res: Response) {
    const winner = await winnerService.updateWinnerStatus(
      req.user!.id,
      req.params.drawResultId,
      req.body.status,
      req.body.rejection_reason
    );
    res.status(200).json({ winner });
  }
};
