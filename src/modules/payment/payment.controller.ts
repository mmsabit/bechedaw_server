import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import paymentService, { type CreatePaymentInput } from "./payment.service.ts";
import type { PaymentMethod, PaymentStatus } from "./payment.model.ts";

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

const getPaymentByTransactionId = async (req: Request, res: Response) => {
    try {
        const transactionId = Array.isArray(req.params.transactionId)
            ? req.params.transactionId[0]
            : req.params.transactionId;
        if (!transactionId?.trim()) {
            res.status(400).json({ message: "Transaction ID is required" });
            return;
        }

        const payment = await paymentService.getPaymentByTransactionId(
            transactionId.trim(),
        );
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

const initiatePayment = async (req: Request, res: Response) => {
    try {
        const source = req.method === "GET" ? req.query : req.body;
        const customer = typeof source.customer === "string"
            ? JSON.parse(source.customer)
            : source.customer;

        const orderId = source.orderId ?? source.tran_id ?? `ORDER-${new ObjectId().toHexString()}`;
        const amount = Number(source.amount ?? 100);
        const method = source.method ?? "CARD";
        const currency = typeof source.currency === "string" ? source.currency : "BDT";
        const customerDetails = customer ?? {
            id: typeof source.customerId === "string" ? source.customerId : "GUEST",
            name: typeof source.cus_name === "string" ? source.cus_name : "Customer Name",
            email: typeof source.cus_email === "string" ? source.cus_email : "customer@example.com",
            phone: typeof source.cus_phone === "string" ? source.cus_phone : "01711111111",
            address: typeof source.cus_add1 === "string" ? source.cus_add1 : "Dhaka",
            city: typeof source.cus_city === "string" ? source.cus_city : "Dhaka",
            country: typeof source.cus_country === "string" ? source.cus_country : "Bangladesh",
            postcode: typeof source.cus_postcode === "string" ? source.cus_postcode : "1000",
        };

        if (!Number.isFinite(amount) || amount <= 0) {
            res.status(400).json({ message: "Amount must be a positive number" });
            return;
        }
        if (!validPaymentMethods.includes(method as PaymentMethod)) {
            res.status(400).json({ message: "Invalid payment method" });
            return;
        }

        const payment = await paymentService.createPayment({
            orderId: String(orderId),
            amount,
            currency,
            method: method as PaymentMethod,
            customer: customerDetails,
        } as CreatePaymentInput);

        const baseUrl = process.env.SERVER_URL ??
            `${req.protocol}://${req.get("host")}`;
        const gateway = await paymentService.initiateSslCommerzPayment(
            payment,
            baseUrl,
        );
        if (!gateway.url) {
            res.status(502).json({ message: "Payment gateway did not return a redirect URL" });
            return;
        }
        res.status(201).json({ success: true, url: gateway.url, payment });
    } catch (error) {
        res.status(500).json({
            message: "Failed to initiate payment",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const handleGatewayCallback = async (
    req: Request,
    res: Response,
    status: PaymentStatus,
) => {
    const payload: Record<string, unknown> = {
        ...(typeof req.query === "object" ? req.query : {}),
        ...(typeof req.body === "object" ? req.body : {}),
    };
    const transactionId = typeof payload.tran_id === "string"
        ? payload.tran_id.trim()
        : undefined;
    if (!transactionId) {
        res.status(400).json({ message: "Transaction ID is required" });
        return;
    }

    const payment = await paymentService.updatePaymentStatus(
        transactionId,
        status,
        payload,
    );
    if (!payment) {
        res.status(404).json({ message: "Payment not found" });
        return;
    }
    res.status(200).json(payment);
};

const success = (req: Request, res: Response) =>
    handleGatewayCallback(req, res, "PAID");

const fail = (req: Request, res: Response) =>
    handleGatewayCallback(req, res, "FAILED");

const cancel = (req: Request, res: Response) =>
    handleGatewayCallback(req, res, "CANCELLED");

const ipn = (req: Request, res: Response) =>
    handleGatewayCallback(
        req,
        res,
        req.body?.status === "VALID" || req.query?.status === "VALID"
            ? "PAID"
            : "FAILED",
    );

export default {
    getAllPayments,
    getPaymentById,
    getPaymentByTransactionId,
    getPaymentsByOrderId,
    getPaymentsByCustomerId,
    createPayment,
    initiatePayment,
    success,
    fail,
    cancel,
    ipn,
};
