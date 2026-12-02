import { NextFunction, Request, Response } from "express";
import ApiError from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { catchAsync } from "../utils/catchAsync.js";


const authMiddleware = catchAsync(
    async (req: Request, res: Response, next: NextFunction) => {

        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith("Bearer ")) {
            throw new ApiError(401, "You are not authorized!");
        }

        const token = authorization.split(" ")[1];

        if (!token) {
            throw new ApiError(401, "Access token is missing!");
        }

        const decoded = verifyAccessToken(token);

        req.user = {
            userId: decoded.userId,
            role: decoded.role
        };

        next();
    }
);

export default authMiddleware;