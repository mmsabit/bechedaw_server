import type { Request, Response } from "express";
import orderService, { type OrderInput } from "./order.service.ts";
import type { OrderStatus, PaymentMethod } from "./order.model.ts";

const validStatuses: OrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "RETURNED",
];

const validPaymentMethods: PaymentMethod[] = [
    "CASH_ON_DELIVERY",
    "CARD",
];

const getAllOrders = async (_req: Request, res: Response) => {
    try {
        res.status(200).json(await orderService.getAllOrders());
    } catch (error) {
        res.status(500).json({
            message: "Failed to load orders",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getOrderById = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const order = await orderService.getOrderById(id);
        if (!order) {
            res.status(404).json({ message: "Order not found" });
            return;
        }
        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({
            message: "Failed to load order",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getOrdersByCustomerId = async (req: Request, res: Response) => {
    try {
        const customerIdParam = req.params.customerId;
        const customerId = Array.isArray(customerIdParam)
            ? customerIdParam[0]
            : customerIdParam;
        if (!customerId?.trim()) {
            res.status(400).json({ message: "Customer ID is required" });
            return;
        }
        res.status(200).json(
            await orderService.getOrdersByCustomerId(customerId.trim()),
        );
    } catch (error) {
        res.status(500).json({
            message: "Failed to load customer orders",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getOrdersBySellerId = async (req: Request, res: Response) => {
    try {
        const sellerIdParam = req.params.sellerId;
        const sellerId = Array.isArray(sellerIdParam)
            ? sellerIdParam[0]
            : sellerIdParam;
        if (!sellerId?.trim()) {
            res.status(400).json({ message: "Seller ID is required" });
            return;
        }
        res.status(200).json(
            await orderService.getOrdersBySellerId(sellerId.trim()),
        );
    } catch (error) {
        res.status(500).json({
            message: "Failed to load seller orders",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const createOrder = async (req: Request, res: Response) => {
    try {
        const requiredFields = [
            "listingId",
            "listingName",
            "listingImage",
            "seller",
            "quantity",
            "unitPrice",
            "payment",
            "customer",
        ];
        const missingField = requiredFields.find((field) =>
            req.body[field] === undefined ||
            req.body[field] === null ||
            req.body[field] === ""
        );
        if (missingField) {
            res.status(400).json({ message: `${missingField} is required` });
            return;
        }

        const quantity = Number(req.body.quantity);
        const unitPrice = Number(req.body.unitPrice);
        if (!Number.isInteger(quantity) || quantity < 1) {
            res.status(400).json({ message: "Quantity must be a positive whole number" });
            return;
        }
        if (!Number.isFinite(unitPrice) || unitPrice < 0) {
            res.status(400).json({ message: "Unit price must be a valid positive number" });
            return;
        }
        if (!validPaymentMethods.includes(req.body.payment)) {
            res.status(400).json({ message: "Invalid payment method" });
            return;
        }
        if (req.body.order_status
            && !validStatuses.includes(req.body.order_status)) {
            res.status(400).json({ message: "Invalid order status" });
            return;
        }

        const order = await orderService.createOrder({
            ...req.body,
            quantity,
            unitPrice,
        } as OrderInput);
        res.status(201).json(order);
    } catch (error) {
        res.status(500).json({
            message: "Failed to create order",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const updateOrder = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const updateData: Partial<OrderInput> = { ...req.body };

        if (Object.prototype.hasOwnProperty.call(updateData, "quantity")) {
            const quantity = Number(updateData.quantity);
            if (!Number.isInteger(quantity) || quantity < 1) {
                res.status(400).json({ message: "Quantity must be a positive whole number" });
                return;
            }
            updateData.quantity = quantity;
        }
        if (Object.prototype.hasOwnProperty.call(updateData, "unitPrice")) {
            const unitPrice = Number(updateData.unitPrice);
            if (!Number.isFinite(unitPrice) || unitPrice < 0) {
                res.status(400).json({ message: "Unit price must be a valid positive number" });
                return;
            }
            updateData.unitPrice = unitPrice;
        }
        if (updateData.payment
            && !validPaymentMethods.includes(updateData.payment)) {
            res.status(400).json({ message: "Invalid payment method" });
            return;
        }
        if (updateData.order_status
            && !validStatuses.includes(updateData.order_status)) {
            res.status(400).json({ message: "Invalid order status" });
            return;
        }

        const order = await orderService.updateOrder(id, updateData);
        if (!order) {
            res.status(404).json({ message: "Order not found or no fields provided" });
            return;
        }
        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({
            message: "Failed to update order",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

export default {
    getAllOrders,
    getOrderById,
    getOrdersByCustomerId,
    getOrdersBySellerId,
    createOrder,
    updateOrder,
};