import type { Request, Response } from "express";
import userService from "./user.service.ts";

const getALLUser = async(req: Request, res:Response) => {
    const user = await userService.loadAllUser();
    res.send(user)
}

export default {
    getALLUser
}