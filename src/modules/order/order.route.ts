import { Router } from "express";
import orderController from "./order.controller.ts";

export const orderRouter = Router();

orderRouter.get("/", orderController.getAllOrders);

orderRouter.post("/", orderController.createOrder);
orderRouter.patch("/:id", orderController.updateOrder);