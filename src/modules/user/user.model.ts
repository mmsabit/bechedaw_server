import type { ObjectId } from 'mongodb';
import { db } from '../../config/db.ts';

export type UserRole = 'admin' | 'user' | 'seller';
export type SellerApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  _id: ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string;
  createdAt: Date;
  updatedAt: Date;
  role: UserRole;
  isApprovedseller: SellerApprovalStatus;
  termsAccepted: boolean;
}

export const userCollection = db.collection<User>('user')