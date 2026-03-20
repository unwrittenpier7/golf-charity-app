import { Request, Response } from "express";
import { paymentService } from "./payment.service.js";

export const paymentController = {
  async checkout(req: Request, res: Response) {
    const result = await paymentService.mockCheckout(req.user!.id, req.body.planId);
    res.status(200).json(result);
  }
};
