import { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError.js";
import { subscriptionService } from "./subscription.service.js";

const getRouteParam = (value: string | string[] | undefined, name: string) => {
  if (typeof value !== "string") {
    throw new ApiError(400, `Invalid ${name}`);
  }

  return value;
};

export const subscriptionController = {
  async listPlans(_req: Request, res: Response) {
    const plans = await subscriptionService.listPlans();
    res.status(200).json({ plans });
  },

  async create(req: Request, res: Response) {
    const result = await subscriptionService.createSubscription({
      userId: req.user!.id,
      planId: req.body.planId,
      charityPercent: req.body.charityPercent
    });

    res.status(201).json(result);
  },

  async getActive(req: Request, res: Response) {
    const subscription = await subscriptionService.getActiveSubscription(req.user!.id);
    res.status(200).json({ subscription });
  },

  async cancel(req: Request, res: Response) {
    const subscription = await subscriptionService.cancelSubscription(
      req.user!.id,
      getRouteParam(req.params.subscriptionId, "subscriptionId")
    );
    res.status(200).json({ subscription });
  }
};
