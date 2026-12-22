import { Router } from "express";
import { userRouter } from "../modules/user/user.route.ts";
import { sellerRouter } from "../modules/seller/seller.route.ts";
import { catRouter } from "../modules/listing-cat/cat.route.ts";



const router = Router();

router.use('/user', userRouter);
router.use('/seller', sellerRouter);
router.use('/category', catRouter);


export default router