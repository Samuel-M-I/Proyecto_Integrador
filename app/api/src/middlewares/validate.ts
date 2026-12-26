import { NextFunction, Request, Response } from "express";
import { errorHandler } from "./errorHandler";
import { ZodType } from "zod";

export function validate(schema: ZodType){
    return (req:Request, _res:Response, next:NextFunction )=>{
        try{
            req.body=schema.parse(req.body);
            next();
        }catch (err){
            errorHandler(err,req,_res,next);
        }
    }
}