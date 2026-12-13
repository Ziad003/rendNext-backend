import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { PropertyService } from "./property.service.js";
import sendResponse from "../../utils/sendResponse.js";

const createProperty=catchAsync(async(req:Request,res:Response)=>{
    const userId=req.user?.userId!;
    const result=await PropertyService.createProperty(userId,req.body);
    sendResponse(res,201,"Property created successfully",result) 
});

const getAllProperties=catchAsync(async(req:Request,res:Response)=>{
    const result=await PropertyService.getAllProperties(req.query);
    sendResponse(res,200,"Properties retrieved successfully",result);
});

const getSingleProperty=catchAsync(async(req:Request,res:Response)=>{
    const {id}=req.params;
    const result=await PropertyService.getSingleProperty(id as string)
    sendResponse(res,200, "Properties retrieved successfully",result);
});

const updateProperty=catchAsync(async(req:Request,res:Response)=>{
    const {id}=req.params
    const userId=req.user?.userId!;
    const userRole=req.user?.role!;

    const result=await PropertyService.updateProperty(id as string,userId,userRole,req.body);

    sendResponse(res,200,"Property updated successfully",result);
})

const deleteProperty=catchAsync(async(req:Request,res:Response)=>{
    const {id}=req.params;
    const userId=req.user?.userId!;
    const userRole=req.user?.role!;
    const result=await PropertyService.deleteProperty(id as string, userId, userRole);
    sendResponse(res,200,"Property delete successfully",result)
});

export const PropertyController={
    createProperty,
    getAllProperties,
    getSingleProperty,
    updateProperty,
    deleteProperty
}