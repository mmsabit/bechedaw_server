import { ObjectId } from "mongodb";
import {
    paymentCollection,
    type PaymentCustomer,
    type PaymentMethod,
    type Payments,
    type PaymentStatus,
} from "./payment.model.ts";

export type CreatePaymentInput = {
    orderId: string;
    amount: number;
    currency?: string;
    method: PaymentMethod;
    customer: PaymentCustomer;
};

const getAllPayments = async (): Promise<Payments[]> =>
    paymentCollection.find().toArray();

const getPaymentById = async (id: string): Promise<Payments | null> => {
    if (!ObjectId.isValid(id)) return null;
    return paymentCollection.findOne({ _id: new ObjectId(id) });
};

const getPaymentsByOrderId = async (orderId: string): Promise<Payments[]> =>
    paymentCollection.find({ orderId }).toArray();

const getPaymentsByCustomerId = async (customerId: string): Promise<Payments[]> =>
    paymentCollection.find({ "customer.id": customerId }).toArray();

const createPayment = async (data: CreatePaymentInput): Promise<Payments> => {
    const now = new Date();
    const payment: Payments = {
        _id: new ObjectId(),
        orderId: data.orderId,
        transactionId: `TXN-${new ObjectId().toHexString()}`,
        amount: data.amount,
        currency: data.currency ?? "BDT",
        method: data.method,
        status: "PENDING",
        customer: data.customer,
        createdAt: now,
        updatedAt: now,
    };

    await paymentCollection.insertOne(payment);
    return payment;
};

const updatePaymentStatus = async (
    transactionId: string,
    status: PaymentStatus,
    gatewayResponse?: Record<string, unknown>,
): Promise<Payments | null> =>
    paymentCollection.findOneAndUpdate(
        { transactionId },
        {
            $set: {
                status,
                gatewayResponse,
                updatedAt: new Date(),
            },
        },
        { returnDocument: "after" },
    );

export default {
    getAllPayments,
    getPaymentById,
    getPaymentsByOrderId,
    getPaymentsByCustomerId,
    createPayment,
    updatePaymentStatus,
};
