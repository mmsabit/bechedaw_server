import { createRemoteJWKSet, jwtVerify } from "jose";
import type { NextFunction, Request, Response } from "express";
import 'dotenv/config'

interface ErrorResponse {
    message: string;
}

export const VerifyToken = async (req: Request, res: Response<ErrorResponse>, next: NextFunction): Promise<Response<ErrorResponse> | void> =>{
    const publicGetPaths = [
        /^\/api\/v1\/listing(?:\/activesell|\/search)?\/?$/,
        /^\/api\/v1\/listing\/[^/]+\/?$/,
        /^\/api\/v1\/category(?:\/[^/]+)?\/?$/,
    ];
    const publicPaymentPaths = [
        /^\/api\/v1\/payment\/(?:success|fail|cancel|ipn)\/?$/,
    ];

    const originalPath = req.originalUrl.split("?")[0];
    const isPublicListingRead =
        req.method === "GET" &&
        publicGetPaths.some((pathPattern) => pathPattern.test(originalPath));
    const isPublicPaymentCallback =
        ["GET", "POST"].includes(req.method) &&
        publicPaymentPaths.some((pathPattern) => pathPattern.test(originalPath));

    if (isPublicListingRead || isPublicPaymentCallback) {
        next();
        return;
    }

    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).send({message: "Unauthorized Access"});
    }

    const token = authHeader.slice("Bearer ".length).trim();

    if (!token) {
        return res.status(401).send({message: "Unauthorized Access"});
    }

    const jwks = createRemoteJWKSet(new URL(`${process.env.CLIENT_URI}/api/auth/jwks`));

    try{
        const { payload } = await jwtVerify(token, jwks);
        next();
    }
    catch{
        return res.status(401).send({message: "Unauthorized Access"});
    }
}