import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { AuthService } from "./auth.service.js";
import sendResponse from "../../utils/sendResponse.js";

const register=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const result=await AuthService.register(req.body)

    sendResponse(res,201, "User registered successfully!",result);

});

const login=catchAsync(async(req:Request,res:Response,next:NextFunction)=>{
    const result=await AuthService.login(req.body);

    sendResponse(res,200,"Login successfull!",result)
});

export const AuthController={
    register,
    login
}