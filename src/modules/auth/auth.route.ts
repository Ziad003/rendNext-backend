import { Router } from "express";
import { AuthController } from "./auth.contoller.js";

const router=Router()

router.post("/regis",AuthController.register);
router.post("/login",AuthController.login);

export const AuthRouter=router