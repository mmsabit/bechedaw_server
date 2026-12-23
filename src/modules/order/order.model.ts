import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED";

export type PaymentMethod =
  | "CASH_ON_DELIVERY"
  | "CARD"



export interface OrderSeller {
  id: string;
  name: string;
  image:string
}

export interface OrderCustomer {
  name: string;
  phone: string;
  address: string;
  note: string;
  id: string;
}

export interface Order {
  _id: ObjectId;
  listingId: string;
  listingName: string;
  listingImage:string;
  seller: OrderSeller;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  payment: PaymentMethod;
  order_status: OrderStatus;
  deliveryDate?: string;
  customer: OrderCustomer;
}

export const orderCollection = db.collection<Order>('order')