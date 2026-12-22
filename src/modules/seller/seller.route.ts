import { Router } from "express";
import sellerController from "./seller.controller.ts";

export const sellerRouter = Router();

sellerRouter.get('/', sellerController.getAllSeller);
sellerRouter.patch('/:id', sellerController.updateSeller);