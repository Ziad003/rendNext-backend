import { Router } from "express";
import { PropertyController } from "./property.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router=Router()

router.get("/",PropertyController.getAllProperties);
router.get("/:id",PropertyController.getSingleProperty);

router.post("/", authMiddleware,
    roleMiddleware("LANDLORD", "ADMIN"),
    PropertyController.createProperty
)

router.patch("/:id", authMiddleware, 
    roleMiddleware("LANDLORD","ADMIN"),
    PropertyController.updateProperty
)

router.delete("/:id",authMiddleware,
    roleMiddleware("ADMIN","LANDLORD"),
    PropertyController.deleteProperty
)

export const PropertyRouter=router;