import { Router } from "express";
import { authRouter } from "../modules/auth/auth.routes.js";
import { subscriptionRouter } from "../modules/subscriptions/subscription.routes.js";
import { scoreRouter } from "../modules/scores/score.routes.js";
import { drawRouter } from "../modules/draws/draw.routes.js";
import { charityRouter } from "../modules/charity/charity.routes.js";
import { winnerRouter } from "../modules/winners/winner.routes.js";
import { dashboardRouter } from "../modules/dashboard/dashboard.routes.js";
import { adminRouter } from "../modules/admin/admin.routes.js";
import { paymentRouter } from "../modules/payments/payment.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/subscriptions", subscriptionRouter);
apiRouter.use("/scores", scoreRouter);
apiRouter.use("/draws", drawRouter);
apiRouter.use("/charities", charityRouter);
apiRouter.use("/winners", winnerRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/payments", paymentRouter);
