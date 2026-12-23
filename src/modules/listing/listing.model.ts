import type { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export type ProductCondition = "Brand New" | "Used" | "Refurbished";

export type ListingStatus =
  | "ACTIVE"
  | "SOLD"
  | "PENDING"
  | "REJECTED"
  | "EXPIRED";



export interface ProductSeller {
  id: string;
  name: string;
  avatar?: string;
  email:string;
}



export interface ProductListing {
  _id: ObjectId;
  title: string;
  description: string;
  category: string;
  price: number;
  condition: ProductCondition;
  images: string;
  seller: ProductSeller | string;
  location: string;
  status: ListingStatus;
  stock:number;
}

export const listingCollection = db.collection<ProductListing>('listing')