import { Router } from "express";
import orderController from "./order.controller.ts";

export const orderRouter = Router();

orderRouter.get("/", orderController.getAllOrders);
orderRouter.get("/customer/:customerId", orderController.getOrdersByCustomerId);
orderRouter.get("/seller/:sellerId", orderController.getOrdersBySellerId);
orderRouter.get("/:id", orderController.getOrderById);
orderRouter.post("/", orderController.createOrder);
orderRouter.patch("/:id", orderController.updateOrder);