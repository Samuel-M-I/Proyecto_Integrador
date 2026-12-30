import { Router } from "express";
import { validate } from "../../middlewares/validate";
import { LoginSchema, registerSchema } from "./auth.schema";
import * as authController from "./auth.controller"

export const authRouter =Router();

authRouter.post('/register',validate(registerSchema),authController.register);
authRouter.post('/login',validate(LoginSchema),authController.Login);