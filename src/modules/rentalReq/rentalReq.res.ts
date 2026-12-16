import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";
import { RentalRequestController } from "./rentalReq.controller.js";

const router=Router();

router.post("/",authMiddleware, roleMiddleware("TENANT"), RentalRequestController.createRentalRequest);
router.get("/",authMiddleware, roleMiddleware("TENANT", "LANDLORD", "ADMIN"),RentalRequestController.getMyRentalRequests);
router.patch("/:id/status", authMiddleware, roleMiddleware("TENANT", "LANDLORD", "ADMIN"), RentalRequestController.updateRentalStatus);

export const RentalRequestRouter=router;