import { Request, Response } from "express";
import * as authService from './auth.services';
import { RegisterInput } from "./auth.schema";



export async function register(req:Request, res:Response) {
    const result = await authService.register(req.body as RegisterInput);
    res.status(201).json(result);
}