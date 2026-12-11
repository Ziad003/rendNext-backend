import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { AccessTokenGenService } from "./tokenGen.service.js";
import config from "../../config/index.js";
import sendResponse from "../../utils/sendResponse.js";

const createAccessToken = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    const result = await AccessTokenGenService.generateNewAccessToken(refreshToken);

    res.cookie("accessToken", result.accessToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: config.nodeEnv === "production",
        maxAge: 1000 * 60 * 60 * 24,
    });

    sendResponse(res, 200, "New access token generated!", result.accessToken);
})

export const AccessTokenGenController = {
    createAccessToken
}