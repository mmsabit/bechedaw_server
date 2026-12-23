import { ObjectId, type Filter } from "mongodb";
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

const searchListings = async (
    query: Record<string, unknown>,
): Promise<ProductListing[]> => {
    const getQueryValue = (key: string): string | undefined => {
        const value = query[key];
        if (Array.isArray(value)) {
            return typeof value[0] === "string" ? value[0].trim() : undefined;
        }
        return typeof value === "string" ? value.trim() : undefined;
    };

    const filter: Filter<ProductListing> = {};
    const searchTerm = getQueryValue("q") ?? getQueryValue("search");

    if (searchTerm) {
        const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(escapedTerm, "i");
        filter.$or = [
            { title: regex },
            { description: regex },
            { category: regex },
            { condition: regex },
            { location: regex },
            { status: regex },
            { "seller.id": regex },
            { "seller.name": regex },
            { "seller.email": regex },
            { seller: regex },
        ];
    }

    const textFields = ["title", "description", "category", "condition", "location", "status"];
    for (const field of textFields) {
        const value = getQueryValue(field);
        if (value) {
            Object.assign(filter, { [field]: new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") });
        }
    }

    const sellerId = getQueryValue("sellerId");
    const sellerName = getQueryValue("sellerName");
    const sellerEmail = getQueryValue("sellerEmail");
    if (sellerId) {
        filter.$and = [
            ...(filter.$and ?? []),
            { $or: [{ "seller.id": sellerId }, { seller: sellerId }] },
        ];
    }
    if (sellerName) {
        filter["seller.name"] = new RegExp(sellerName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }
    if (sellerEmail) {
        filter["seller.email"] = new RegExp(sellerEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }

    for (const field of ["price", "stock"] as const) {
        const value = getQueryValue(field);
        if (value) {
            const number = Number(value);
            if (!Number.isNaN(number)) {
                Object.assign(filter, { [field]: number });
            }
        }
    }

    return listingCollection.find(filter).toArray();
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
    searchListings,
    createListing,
    updateListing,
    deleteListing,
};