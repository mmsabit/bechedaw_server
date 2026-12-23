import type { Request, Response } from "express";
import listingService from "./listing.service.ts";

const getAllListings = async (_req: Request, res: Response) => {
    try {
        const listings = await listingService.getAllListings();
        res.status(200).json(listings);
    } catch (error) {
        res.status(500).json({
            message: "Failed to load listings",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getListingById = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const listing = await listingService.getListingById(id);

        if (!listing) {
            res.status(404).json({ message: "Listing not found" });
            return;
        }

        res.status(200).json(listing);
    } catch (error) {
        res.status(500).json({
            message: "Failed to load listing",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getListingsBySellerId = async (req: Request, res: Response) => {
    try {
        const sellerIdParam = req.params.sellerId;
        const sellerId = Array.isArray(sellerIdParam)
            ? sellerIdParam[0]
            : sellerIdParam;

        if (!sellerId?.trim()) {
            res.status(400).json({ message: "Seller ID is required" });
            return;
        }

        const listings = await listingService.getListingsBySellerId(sellerId.trim());
        res.status(200).json(listings);
    } catch (error) {
        res.status(500).json({
            message: "Failed to load seller listings",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const getActiveListings = async (_req: Request, res: Response) => {
    try {
        const listings = await listingService.getActiveListings();
        res.status(200).json(listings);
    } catch (error) {
        res.status(500).json({
            message: "Failed to load active listings",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const searchListings = async (req: Request, res: Response) => {
    try {
        const listings = await listingService.searchListings(req.query);
        res.status(200).json(listings);
    } catch (error) {
        res.status(500).json({
            message: "Failed to search listings",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const createListing = async (req: Request, res: Response) => {
    try {
        const requiredFields = [
            "title",
            "description",
            "category",
            "price",
            "condition",
            "images",
            "seller",
            "location",
            "stock",
        ];

        const missingField = requiredFields.find((field) =>
            req.body[field] === undefined ||
            req.body[field] === null ||
            req.body[field] === ""
        );

        if (missingField) {
            res.status(400).json({ message: `${missingField} is required` });
            return;
        }

        const stock = Number(req.body.stock);
        if (!Number.isInteger(stock) || stock < 0) {
            res.status(400).json({ message: "Stock must be a valid whole number" });
            return;
        }

        const listing = await listingService.createListing({
            ...req.body,
            price: Number(req.body.price),
            stock,
        });
        res.status(201).json(listing);
    } catch (error) {
        res.status(500).json({
            message: "Failed to create listing",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const updateListing = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const updateData = { ...req.body };

        if (Object.prototype.hasOwnProperty.call(updateData, "stock")) {
            const stock = Number(updateData.stock);
            if (!Number.isInteger(stock) || stock < 0) {
                res.status(400).json({ message: "Stock must be a valid whole number" });
                return;
            }
            updateData.stock = stock;
        }

        if (Object.prototype.hasOwnProperty.call(updateData, "price")) {
            updateData.price = Number(updateData.price);
        }

        const listing = await listingService.updateListing(id, updateData);

        if (!listing) {
            res.status(404).json({ message: "Listing not found or no fields provided" });
            return;
        }

        res.status(200).json(listing);
    } catch (error) {
        res.status(500).json({
            message: "Failed to update listing",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};

const deleteListing = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const deleted = await listingService.deleteListing(id);

        if (!deleted) {
            res.status(404).json({ message: "Listing not found" });
            return;
        }

        res.status(200).json({ message: "Listing deleted successfully" });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete listing",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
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