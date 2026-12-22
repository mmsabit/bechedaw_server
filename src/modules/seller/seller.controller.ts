import type { Request, Response } from "express";
import sellerService from "./seller.service.ts";

const getAllSeller = async (req: Request, res: Response) => {
    const seller = await sellerService.loadAllSeller();
    res.status(200).json(seller);
}

const updateSeller = async (req: Request, res: Response) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const seller = await sellerService.updateSeller(id, req.body);

        if (!seller) {
            res.status(404).json({ message: "Seller not found or no valid fields provided" });
            return;
        }

        res.status(200).json(seller);
    } catch (error) {
        res.status(500).json({
            message: "Failed to update seller",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
}

export default {
    getAllSeller,
    updateSeller,
}