import jwt , { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { UserRole } from './../types/roles';



export interface TokenPayload{
    id: string;
    roles: UserRole[];
}

export function signToken(payload:TokenPayload):string{
    return jwt.sign(payload,env.JWT_SECRET,{
        expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn']
    });
}