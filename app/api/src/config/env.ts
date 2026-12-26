import 'dotenv/config';
import {z} from 'zod';

//Establece el formato de los valores que debe recibir del .env

const envSchema = z.object({
    NODE_ENV:z.enum(["development", "test" , "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3000),
    MONGODB_URI:z
    .string()
    .min(1,'MONGODB_URI es obligatoria')
    .refine((val)=>val.startsWith('mongodb://')||val.startsWith('mongodb+srv://'),
    'MONGODB_URI debe iniciar con mongodb:// o mongodb+srv://'),
    JWT_SECRET: z.string().min(32,'La llave debe tener un minimo de 32 caracteres'),
    JWT_EXPIRES_IN: z.string().default('8h')
    
});
//Recibo el .env
const parsed =envSchema.safeParse(process.env);

//Si algo no esta bien ej. formato no cumplido o estilo no hay dato muestra el error
if(!parsed.success){
    console.error('Error de configuración en variable de entorno')
    const { fieldErrors }=z.flattenError(parsed.error);
    for (const [key , messages] of Object.entries(fieldErrors)){
        if(messages && messages.length>0 ){
            console.error(` - ${key}: ${messages.join(', ')} `);
        }
    }
    process.exit(1);
}
//exporta los datos como 'env' y el formato como 'Env'
export const env = parsed.data;
export type Env = typeof env;