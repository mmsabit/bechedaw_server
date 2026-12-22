import { Router } from "express";
import { userRouter } from "../modules/user/user.route.ts";
import { sellerRouter } from "../modules/seller/seller.route.ts";
import { catRouter } from "../modules/listing-cat/cat.route.ts";
import { listingRouter } from "../modules/listing/listing.route.ts";



const router = Router();

router.use('/user', userRouter);
router.use('/seller', sellerRouter);
router.use('/category', catRouter);
router.use('/listing', listingRouter);


export default router