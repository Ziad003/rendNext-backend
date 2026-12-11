import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { AuthService } from "./auth.service.js";
import sendResponse from "../../utils/sendResponse.js";
import config from "../../config/index.js";

const register = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await AuthService.register(req.body)

    sendResponse(res, 201, "User registered successfully!", result);

});

const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { accessToken, refreshToken, user } = await AuthService.login(req.body);

    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: config.nodeEnv === "production",
        maxAge: 1000 * 60 * 60 * 24,
    });
    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: config.nodeEnv === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    sendResponse(res, 200, "Login successfull!", { accessToken, refreshToken, user })
});

const getMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.userId

    if (!userId) {
        throw new Error("User information missing!");
    }

    const result = await AuthService.getme(userId);

    sendResponse(res, 200, "User information retrieved!", result);

})

export const AuthController = {
    register,
    login,
    getMe
}