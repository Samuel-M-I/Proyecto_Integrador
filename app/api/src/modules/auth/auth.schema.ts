import {z} from 'zod';
import { REGISTERABLE_ROLES } from '../../types/roles';

export const registerSchema = z.object({
    name:z.string({error: 'El nombre es obligatorio'}).trim().min(2,'El nombre debe tener al menos 2 caracteres'),
    email: z.string({error:'El correo es obligatorio'}).trim().toLowerCase().pipe(z.email({error:'El correo no es valido'})),
    password: z.string({error: 'La contraseña  es obligatoria'}).min(8,'La contraseña debe tener al menos 8 caracteres').refine((value)=> Buffer.byteLength(value,'utf8')<=72,'La contraseña es demasiado larga'),
    phone: z.string().trim().min(1).optional(),
    roles:z.array(
        z.enum(REGISTERABLE_ROLES,{error:'Rol no permitido'}),{error:'Los roles son obligatorios'})
        .min(1,'Elige como minimo un rol').transform((roles)=>[...new Set(roles)]),

});

export const LoginSchema = z.object({
    email: z.string({error: 'El correo es obligatorio'}).trim().toLowerCase().pipe(z.email({error:'El correo no es valido'})),
    password: z.string({error:'La contraseña es obligatoria'}),
});

export type RegisterInput= z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof LoginSchema>