import express from 'express';
import { getDBStatus } from './config/db';
import { authRouter } from './modules/auth/auth.routes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

app.use(express.json());

//Revisa si la conexion con la base de datos esta bien, sino muestra el estado de la base de datos
app.get('/health', (req,res)=>{
    const estado=getDBStatus();
    if (estado==='connected'){
        res.status(200).json({
            status: 'ok',
            db: estado
        });
        return;
    }
    res.status(503).json({status:'error',db: estado });
});

app.use('/api/auth',authRouter);

app.use(errorHandler)
export {app};