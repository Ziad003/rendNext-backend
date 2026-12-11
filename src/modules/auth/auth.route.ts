import { Router } from "express";
import { AuthController } from "./auth.contoller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";

const router = Router()

router.post("/regis", AuthController.register);
router.post("/login", AuthController.login);
router.get("/me", authMiddleware, AuthController.getMe)

export const AuthRouter = router