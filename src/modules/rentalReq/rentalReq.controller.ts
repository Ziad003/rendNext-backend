import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import sendResponse from "../../utils/sendResponse.js";
import { RentalRequestService } from "./rentalReq.service.js";
import { ro } from "zod/locales";
import { Role } from "../../generated/prisma/enums.js";

const createRentalRequest = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId!;
    const result = await RentalRequestService.createRentalRequest(userId, req.body);
    sendResponse(res, 201, "Rental request created successfully", result);
})

const getMyRentalRequests = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?.userId!;
    const role = req.user?.role!;
    const result = await RentalRequestService.getMyRentalRequests(userId, role);
    sendResponse(res, 200, "Rental requests retrieved successfully", result);
})

const updateRentalStatus = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const userId = req.user?.userId!;
    const role = req.user?.role!;
    const {status}= req.body
    const result = await RentalRequestService.updateRentalStatus(id as string, userId, role, status);
    sendResponse(res,200,"Rental request status updated successfully", result)
});

export const RentalRequestController={
    createRentalRequest,
    getMyRentalRequests,
    updateRentalStatus
}