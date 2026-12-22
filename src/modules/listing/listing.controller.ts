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
        ];

        const missingField = requiredFields.find((field) => !req.body[field]);

        if (missingField) {
            res.status(400).json({ message: `${missingField} is required` });
            return;
        }

        const listing = await listingService.createListing(req.body);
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
        const listing = await listingService.updateListing(id, req.body);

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
    createListing,
    updateListing,
    deleteListing,
};