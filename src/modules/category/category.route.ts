import { Router } from "express";
import { CategoryController } from "./category.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router=Router();

router.get("/", CategoryController.getAllCategories);
router.post("/", authMiddleware, roleMiddleware("ADMIN"), CategoryController.createCategory)
router.delete("/:id",authMiddleware,roleMiddleware("ADMIN"),CategoryController.deleteCategory)

export const CategoryRouter=router