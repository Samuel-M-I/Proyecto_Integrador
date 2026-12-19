import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import type { NextFunction, Request, Response } from "express";


export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction,
){
    if (err instanceof AppError){
        return res.status(err.statusCode).json({message: err.message});
    }

    if (err instanceof ZodError){
        const errors = err.issues.map((issue)=>({
            field: issue.path.join('.'),
            message: issue.message,
        }));

        return res.status(400).json({message: 'Datos invalidos', errors});
    }

    console.error(err);
    return res.status(500).json({message: 'Error interno '});
}
