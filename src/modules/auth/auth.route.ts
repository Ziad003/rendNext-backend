import { Router } from "express";
import { AuthController } from "./auth.contoller.js";

const router=Router()

router.post("/regis",AuthController.register)

export const AuthRouter=router