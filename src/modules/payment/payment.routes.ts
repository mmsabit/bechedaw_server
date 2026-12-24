import { Router } from "express";
import paymentController from "./payment.controller.ts";

export const paymentRouter = Router();

paymentRouter.get("/", paymentController.getAllPayments);
paymentRouter.get("/order/:orderId", paymentController.getPaymentsByOrderId);
paymentRouter.get("/customer/:customerId", paymentController.getPaymentsByCustomerId);
paymentRouter.get("/:id", paymentController.getPaymentById);
paymentRouter.post("/", paymentController.createPayment);