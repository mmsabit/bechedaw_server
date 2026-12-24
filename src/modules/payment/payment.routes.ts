import { Router } from "express";
import paymentController from "./payment.controller.ts";

export const paymentRouter = Router();

paymentRouter.get("/", paymentController.getAllPayments);
paymentRouter.get("/order/:orderId", paymentController.getPaymentsByOrderId);
paymentRouter.get("/customer/:customerId", paymentController.getPaymentsByCustomerId);
paymentRouter.get("/transaction/:transactionId", paymentController.getPaymentByTransactionId);
paymentRouter.get("/init", paymentController.initiatePayment);
paymentRouter.post("/init", paymentController.initiatePayment);
paymentRouter.get("/success", paymentController.success);
paymentRouter.post("/success", paymentController.success);
paymentRouter.get("/fail", paymentController.fail);
paymentRouter.post("/fail", paymentController.fail);
paymentRouter.get("/cancel", paymentController.cancel);
paymentRouter.post("/cancel", paymentController.cancel);
paymentRouter.get("/ipn", paymentController.ipn);
paymentRouter.post("/ipn", paymentController.ipn);
paymentRouter.get("/:id", paymentController.getPaymentById);
paymentRouter.post("/", paymentController.createPayment);