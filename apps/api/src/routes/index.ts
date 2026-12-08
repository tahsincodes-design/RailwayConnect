import { Router } from "express";
import { trainRouter } from "../modules/trains/train.routes.ts";
import { availabilityRouter } from "../modules/availablity/availability.route.ts";
import { paymentRouter } from "../modules/payments/payment.routes.ts";

const router = Router();

router.use('/trains', trainRouter);
router.use('/availability', availabilityRouter);
router.use('/payments', paymentRouter);

export default router;