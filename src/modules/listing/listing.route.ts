import { Router } from "express";
import listingController from "./listing.controller.ts";

export const listingRouter = Router();

listingRouter.get("/", listingController.getAllListings);
listingRouter.get("/seller/:sellerId", listingController.getListingsBySellerId);
listingRouter.get("/activesell", listingController.getActiveListings);
listingRouter.get("/search", listingController.searchListings);
listingRouter.get("/:id", listingController.getListingById);
listingRouter.post("/", listingController.createListing);
listingRouter.patch("/:id", listingController.updateListing);
listingRouter.delete("/:id", listingController.deleteListing);