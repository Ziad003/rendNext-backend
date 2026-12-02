import { NextFunction, Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

type Role = "TENANT" | "LANDLORD" | "ADMIN";

const roleMiddleware = (...allowedRoles: Role[]) => {
    return (req: Request, res: Response, next: NextFunction) => {

        if (!req.user) {
            return next(new ApiError(401, "Unauthorized access!"));
        }

        if (!allowedRoles.includes(req.user.role)) {
            return next(
                new ApiError(403, "You do not have permission!")
            );
        }

        next();
    };
};

export default roleMiddleware;