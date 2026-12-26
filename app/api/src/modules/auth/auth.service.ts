import { UserModel } from './../users/users.model';
import { RegisterInput } from './auth.schema';
import { UserDocument } from "../users/users.model";
import { AppError } from '../../utils/AppError';
import bcrypt from 'bcrypt'
import { signToken } from '../../utils/jwt';


const SALT_ROUNDS=10;


export function toAuthUser(user:UserDocument){
    return{ id:user.id as string, name: user.name, roles: user.roles };
}

function isDuplicatedKeyError(error: unknown):boolean{
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

export async function register(input:RegisterInput) {
    const exists= await UserModel.exists({email:input.email});
    if (exists) throw new AppError(409,'El correo ya esta registrado');

    const password = await bcrypt.hash(input.password,SALT_ROUNDS);

    try{
        const user = await UserModel.create({...input,password});
        return{
            token: signToken({id: user.id as string, roles: user.roles}),
            user: toAuthUser(user),
        };
    }catch(error){
            if(isDuplicatedKeyError(error)) throw new AppError(409, 'El correo ya esta registrado');
            throw error;   
        }
}
