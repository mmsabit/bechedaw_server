import { createRequire } from "node:module";
import { ObjectId } from "mongodb";
import {
    paymentCollection,
    type PaymentCustomer,
    type PaymentMethod,
    type Payments,
    type PaymentStatus,
} from "./payment.model.ts";

type SSLCommerzPaymentClient = {
    init(data: Record<string, unknown>): Promise<{
        GatewayPageURL?: string;
        [key: string]: unknown;
    }>;
};

type SSLCommerzPaymentConstructor = new (
    storeId: string,
    storePassword: string,
    isLive: boolean,
) => SSLCommerzPaymentClient;

const require = createRequire(import.meta.url);
const SSLCommerzPayment = require("sslcommerz-lts") as SSLCommerzPaymentConstructor;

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

const getPaymentByTransactionId = async (
    transactionId: string,
): Promise<Payments | null> =>
    paymentCollection.findOne({ transactionId });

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

const initiateSslCommerzPayment = async (
    payment: Payments,
    baseUrl: string,
): Promise<{ url?: string }> => {
    const storeId = process.env.SSLCOMMERZ_STORE_ID;
    const storePassword = process.env.SSLCOMMERZ_STORE_PASS;
    if (!storeId || !storePassword) {
        throw new Error("SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASS are required");
    }

    const sslcz = new SSLCommerzPayment(
        storeId,
        storePassword,
        process.env.SSLCOMMERZ_STORE_IS_LIVE === "true",
    );

    const clientUrl = process.env.CLIENT_URI?.replace(/\/+$/, "");
    if (!clientUrl) {
        throw new Error("CLIENT_URI is required");
    }

    const data = {
        total_amount: payment.amount,
        currency: payment.currency,
        tran_id: payment.transactionId,
        success_url: `${clientUrl}/payment/success`,
        fail_url: `${clientUrl}/payment/fail`,
        cancel_url: `${clientUrl}/payment/cancel`,
        ipn_url: `${baseUrl}/api/v1/payment/ipn`,
        shipping_method: "Courier",
        product_name: `Order ${payment.orderId}`,
        product_category: "General",
        product_profile: "general",
        cus_name: payment.customer.name,
        cus_email: payment.customer.email,
        cus_add1: payment.customer.address,
        cus_add2: payment.customer.address,
        cus_city: payment.customer.city,
        cus_state: payment.customer.city,
        cus_postcode: payment.customer.postcode,
        cus_country: payment.customer.country,
        cus_phone: payment.customer.phone,
        cus_fax: payment.customer.phone,
        ship_name: payment.customer.name,
        ship_add1: payment.customer.address,
        ship_add2: payment.customer.address,
        ship_city: payment.customer.city,
        ship_state: payment.customer.city,
        ship_postcode: payment.customer.postcode,
        ship_country: payment.customer.country,
    };

    const response = await sslcz.init(data);
    return { url: response.GatewayPageURL };
};

export default {
    getAllPayments,
    getPaymentById,
    getPaymentByTransactionId,
    getPaymentsByOrderId,
    getPaymentsByCustomerId,
    createPayment,
    updatePaymentStatus,
    initiateSslCommerzPayment,
};
