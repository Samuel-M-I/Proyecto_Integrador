import { Router } from "express";
import { validate } from "../../middlewares/validate";
import { registerSchema } from "./auth.schema";
import * as authController from "./auth.controller"

export const authRouter =Router();

authRouter.post('/register',validate(registerSchema),authController.register);