import { ObjectId } from "mongodb";
import {
    orderCollection,
    type Order,
    type OrderStatus,
    type PaymentMethod,
    type OrderSeller,
    type OrderCustomer,
} from "./order.model.ts";

export type OrderInput = {
    menuId: string;
    menuName: string;
    menuImage: string;
    vendor: OrderSeller;
    quantity: number;
    unitPrice: number;
    payment: PaymentMethod;
    order_status?: OrderStatus;
    deliveryDate?: string;
    customer: OrderCustomer;
};

const getAllOrders = async (): Promise<Order[]> =>
    orderCollection.find().toArray();

const getOrderById = async (id: string): Promise<Order | null> => {
    if (!ObjectId.isValid(id)) return null;
    return orderCollection.findOne({ _id: new ObjectId(id) });
};

const getOrdersByCustomerId = async (customerId: string): Promise<Order[]> =>
    orderCollection.find({ "customer.id": customerId }).toArray();

const getOrdersByVendorId = async (vendorId: string): Promise<Order[]> =>
    orderCollection.find({ "vendor.id": vendorId }).toArray();

const createOrder = async (data: OrderInput): Promise<Order> => {
    const order: Order = {
        _id: new ObjectId(),
        menuId: data.menuId,
        menuName: data.menuName,
        menuImage: data.menuImage,
        vendor: data.vendor,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        subtotal: data.quantity * data.unitPrice,
        payment: data.payment,
        order_status: data.order_status ?? "PENDING",
        ...(data.deliveryDate ? { deliveryDate: data.deliveryDate } : {}),
        customer: data.customer,
    };

    await orderCollection.insertOne(order);
    return order;
};

const updateOrder = async (
    id: string,
    data: Partial<OrderInput>,
): Promise<Order | null> => {
    if (!ObjectId.isValid(id)) return null;

    const allowedFields: (keyof OrderInput)[] = [
        "menuId",
        "menuName",
        "menuImage",
        "vendor",
        "quantity",
        "unitPrice",
        "payment",
        "order_status",
        "deliveryDate",
        "customer",
    ];

    const fieldsToUpdate: Record<string, unknown> = {};
    for (const field of allowedFields) {
        if (Object.prototype.hasOwnProperty.call(data, field)) {
            fieldsToUpdate[field] = data[field];
        }
    }
    if (Object.keys(fieldsToUpdate).length === 0) return null;

    const existing = await orderCollection.findOne({ _id: new ObjectId(id) });
    if (!existing) return null;

    if (
        Object.prototype.hasOwnProperty.call(fieldsToUpdate, "quantity")
        || Object.prototype.hasOwnProperty.call(fieldsToUpdate, "unitPrice")
    ) {
        const quantity = typeof fieldsToUpdate.quantity === "number"
            ? fieldsToUpdate.quantity
            : existing.quantity;
        const unitPrice = typeof fieldsToUpdate.unitPrice === "number"
            ? fieldsToUpdate.unitPrice
            : existing.unitPrice;
        fieldsToUpdate.subtotal = quantity * unitPrice;
    }

    return orderCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: fieldsToUpdate },
        { returnDocument: "after" },
    );
};

export default {
    getAllOrders,
    getOrderById,
    getOrdersByCustomerId,
    getOrdersByVendorId,
    createOrder,
    updateOrder,
};