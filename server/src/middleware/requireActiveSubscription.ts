import { NextFunction, Request, Response } from "express";
import { subscriptionService } from "../modules/subscriptions/subscription.service.js";

export const requireActiveSubscription = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      return next();
    }

      await subscriptionService.assertActiveSubscription(req.user.id);
      next();
  } catch (error) {
    next(error);
  }
};
