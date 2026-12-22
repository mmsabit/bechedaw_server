import type { Request, Response } from "express";
import sellerService from "./seller.service.ts";

const getAllSeller = async(req:Request, res:Response) =>{
    const seller = await sellerService.loadAllSeller();
    res.send(seller);
}

export default{
    getAllSeller
}