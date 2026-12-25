import { Router } from "express";
import { userRouter } from "../modules/user/user.route.ts";
import { sellerRouter } from "../modules/seller/seller.route.ts";
import { catRouter } from "../modules/listing-cat/cat.route.ts";
import { listingRouter, publicListingRouter } from "../modules/listing/listing.route.ts";
import { orderRouter } from "../modules/order/order.route.ts";
import { paymentRouter } from "../modules/payment/payment.routes.ts";
import { chatRouter } from "../modules/chat/chat.routes.ts";
import { VerifyToken } from "../jwt/jwt.ts";



const router = Router();

router.use('/listing', publicListingRouter);

router.use(VerifyToken);

router.use('/user', userRouter);
router.use('/seller', sellerRouter);
router.use('/category', catRouter);
router.use('/listing', listingRouter);
router.use('/order', orderRouter);
router.use('/payment', paymentRouter);
router.use('/chat', chatRouter);


export default router