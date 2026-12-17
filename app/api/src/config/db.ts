import mongoose from 'mongoose';
import {env} from './env';
//Posibles estados de la base datos vease readyState
const LabelDBState: Record<number, string>={
    0 : 'disconnected',
    1 : 'connected',
    2 : 'connecting',
    3 : 'disconnecting',
    99 : 'uninitialized'
}
export function getDBStatus(){
    return LabelDBState[mongoose.connection.readyState] ?? 'disconnected';
}

export async function connectDB(): Promise<void>{
    await mongoose.connect(env.MONGODB_URI);    
}
export async function disconnectDB() :Promise<void>{
    await mongoose.disconnect();
}