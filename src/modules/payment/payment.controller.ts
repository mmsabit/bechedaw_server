import type { Request, Response } from "express";
import paymentService, { type CreatePaymentInput } from "./payment.service.ts";
import type { PaymentMethod } from "./payment.model.ts";

const validPaymentMethods: PaymentMethod[] = [
    "CASH_ON_DELIVERY",
    "CARD",
];

const getAllPayments = async (_req: Request, res: Response) => {
    try {
        res.status(200).json(await paymentService.getAllPayments());
    } catch (error) {
        res.status(500).json({
            message: "Failed to load payments",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getPaymentById = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const payment = await paymentService.getPaymentById(id);
        if (!payment) {
            res.status(404).json({ message: "Payment not found" });
            return;
        }
        res.status(200).json(payment);
    } catch (error) {
        res.status(500).json({
            message: "Failed to load payment",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getPaymentsByOrderId = async (req: Request, res: Response) => {
    try {
        const orderId = Array.isArray(req.params.orderId)
            ? req.params.orderId[0]
            : req.params.orderId;
        if (!orderId?.trim()) {
            res.status(400).json({ message: "Order ID is required" });
            return;
        }
        res.status(200).json(
            await paymentService.getPaymentsByOrderId(orderId.trim()),
        );
    } catch (error) {
        res.status(500).json({
            message: "Failed to load order payments",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getPaymentsByCustomerId = async (req: Request, res: Response) => {
    try {
        const customerId = Array.isArray(req.params.customerId)
            ? req.params.customerId[0]
            : req.params.customerId;
        if (!customerId?.trim()) {
            res.status(400).json({ message: "Customer ID is required" });
            return;
        }
        res.status(200).json(
            await paymentService.getPaymentsByCustomerId(customerId.trim()),
        );
    } catch (error) {
        res.status(500).json({
            message: "Failed to load customer payments",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const createPayment = async (req: Request, res: Response) => {
    try {
        const { orderId, amount, currency, method, customer } = req.body;
        const requiredFields = ["orderId", "amount", "method", "customer"];
        const missingField = requiredFields.find((field) =>
            req.body[field] === undefined ||
            req.body[field] === null ||
            req.body[field] === ""
        );
        if (missingField) {
            res.status(400).json({ message: `${missingField} is required` });
            return;
        }
        if (!validPaymentMethods.includes(method)) {
            res.status(400).json({ message: "Invalid payment method" });
            return;
        }

        const numericAmount = Number(amount);
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            res.status(400).json({ message: "Amount must be a positive number" });
            return;
        }
        if (!customer?.name || !customer?.email || !customer?.phone ||
            !customer?.address || !customer?.city || !customer?.country ||
            !customer?.postcode) {
            res.status(400).json({ message: "Complete customer details are required" });
            return;
        }

        const payment = await paymentService.createPayment({
            orderId,
            amount: numericAmount,
            currency,
            method,
            customer,
        } as CreatePaymentInput);
        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({
            message: "Failed to initiate payment",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

export default {
    getAllPayments,
    getPaymentById,
    getPaymentsByOrderId,
    getPaymentsByCustomerId,
    createPayment,
};
