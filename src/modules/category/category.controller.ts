import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { CategoryService } from "./category.service.js";
import sendResponse from "../../utils/sendResponse.js";

const createCategory = catchAsync(async (req: Request, res: Response) => {
    const result = await CategoryService.createCategory(req.body);
    sendResponse(res, 201, "Category created successfully", result);
});

const getAllCategories = catchAsync(async (req: Request, res: Response) => {
    const result = await CategoryService.getAllCategories();
    sendResponse(res, 200, "Categories retrived successfully", result);
});

const deleteCategory = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await CategoryService.deleteCategory(id as string);
    sendResponse(res, 200, "Category deleted successfully", result);
});

export const CategoryController = {
    createCategory,
    getAllCategories,
    deleteCategory,
};