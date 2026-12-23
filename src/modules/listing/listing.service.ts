import { ObjectId } from "mongodb";
import {
    listingCollection,
    type ListingStatus,
    type ProductCondition,
    type ProductListing,
    type ProductSeller,
} from "./listing.model.ts";

export type ListingInput = {
    title: string;
    description: string;
    category: string;
    price: number;
    condition: ProductCondition;
    images: string;
    seller: ProductSeller;
    location: string;
    status?: ListingStatus;
    stock: number;
};

const getAllListings = async (): Promise<ProductListing[]> => {
    return listingCollection.find().toArray();
};

const getListingById = async (id: string): Promise<ProductListing | null> => {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    return listingCollection.findOne({ _id: new ObjectId(id) });
};

const getListingsBySellerId = async (
    sellerId: string,
): Promise<ProductListing[]> => {
    return listingCollection
        .find({
            $or: [
                { "seller.id": sellerId },
                { seller: sellerId },
            ],
        })
        .toArray();
};

const getActiveListings = async (): Promise<ProductListing[]> => {
    return listingCollection.find({ status: "ACTIVE" }).toArray();
};

const createListing = async (data: ListingInput): Promise<ProductListing> => {
    const listing: ProductListing = {
        _id: new ObjectId(),
        title: data.title,
        description: data.description,
        category: data.category,
        price: data.price,
        condition: data.condition,
        images: data.images,
        seller: data.seller,
        location: data.location,
        status: data.status ?? "PENDING",
        stock: data.stock,
    };

    await listingCollection.insertOne(listing);
    return listing;
};

const updateListing = async (
    id: string,
    data: Partial<ListingInput>,
): Promise<ProductListing | null> => {
    if (!ObjectId.isValid(id)) {
        return null;
    }

    const allowedFields: (keyof ListingInput)[] = [
        "title",
        "description",
        "category",
        "price",
        "condition",
        "images",
        "seller",
        "location",
        "status",
        "stock",
    ];

    const fieldsToUpdate: Record<string, unknown> = {};

    for (const field of allowedFields) {
        if (Object.prototype.hasOwnProperty.call(data, field)) {
            fieldsToUpdate[field] = data[field];
        }
    }

    if (Object.keys(fieldsToUpdate).length === 0) {
        return null;
    }

    return listingCollection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: fieldsToUpdate },
        { returnDocument: "after" },
    );
};

const deleteListing = async (id: string): Promise<boolean> => {
    if (!ObjectId.isValid(id)) {
        return false;
    }

    const result = await listingCollection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount === 1;
};

export default {
    getAllListings,
    getListingById,
    getListingsBySellerId,
    getActiveListings,
    createListing,
    updateListing,
    deleteListing,
};