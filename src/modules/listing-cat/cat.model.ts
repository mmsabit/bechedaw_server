import type { ObjectId } from 'mongodb';
import { db } from '../../config/db.ts';

export interface Category {
    _id: ObjectId;
    category_name: string;
}

export const categoryCollection = db.collection<Category>('category');