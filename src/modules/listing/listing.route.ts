import { Router } from "express";
import listingController from "./listing.controller.ts";

export const publicListingRouter = Router();
export const listingRouter = Router();

publicListingRouter.get("/activesell", listingController.getActiveListings);

listingRouter.get("/", listingController.getAllListings);
listingRouter.get("/seller/:sellerId", listingController.getListingsBySellerId);
listingRouter.get("/search", listingController.searchListings);
listingRouter.get("/:id", listingController.getListingById);
listingRouter.post("/", listingController.createListing);
listingRouter.patch("/:id", listingController.updateListing);
listingRouter.delete("/:id", listingController.deleteListing);