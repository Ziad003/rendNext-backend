import { Router } from "express";
import { AccessTokenGenController } from "./tokenGen.controller.js";

const router = Router();

router.post("/", AccessTokenGenController.createAccessToken);

export const AccessTokenGenRouter = router;