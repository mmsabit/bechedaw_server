import { Router } from "express";
import listingController from "./listing.controller.ts";

export const listingRouter = Router();

listingRouter.get("/", listingController.getAllListings);
listingRouter.get("/:id", listingController.getListingById);
listingRouter.post("/", listingController.createListing);
listingRouter.patch("/:id", listingController.updateListing);
listingRouter.delete("/:id", listingController.deleteListing);