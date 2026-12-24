import { Router } from "express";
import paymentController from "./payment.controller.ts";

export const paymentRouter = Router();

paymentRouter.get("/", paymentController.getAllPayments);
paymentRouter.get("/order/:orderId", paymentController.getPaymentsByOrderId);
paymentRouter.get("/customer/:customerId", paymentController.getPaymentsByCustomerId);
paymentRouter.get("/init", paymentController.initiatePayment);
paymentRouter.post("/init", paymentController.initiatePayment);
paymentRouter.post("/success", paymentController.success);
paymentRouter.post("/fail", paymentController.fail);
paymentRouter.post("/cancel", paymentController.cancel);
paymentRouter.post("/ipn", paymentController.ipn);
paymentRouter.get("/:id", paymentController.getPaymentById);
paymentRouter.post("/", paymentController.createPayment);