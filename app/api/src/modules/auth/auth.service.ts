import { UserModel } from './../users/users.model';
import { RegisterInput, LoginInput } from './auth.schema';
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

//En caso de que no exista ese gmail aun asi probamos la contraseña pa que consuma aprox el mismo tiempo que si si hubiera asi un ciberdelincuente no nota la dif 
const DUMMY_HASH = bcrypt.hashSync('invalid-password-placeholder', SALT_ROUNDS);

export async function login(input: LoginInput){
    const usuario = await  UserModel.findOne({ email : input.email }).select('+password');
    const passwordToCompare = usuario?.password ?? DUMMY_HASH;
    const isMatch = await bcrypt.compare(input.password,passwordToCompare);
    if (!usuario|| !isMatch) throw new AppError(401, 'Credenciales inválidas');
    if (usuario.active ===  false) throw new AppError(403, 'Cuenta desactivada');
    return{
        token: signToken({id: usuario.id as string, roles: usuario.roles }),
        user: toAuthUser(usuario),
    };
    
}