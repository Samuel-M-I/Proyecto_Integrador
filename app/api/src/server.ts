import { app } from "./app";
import { connectDB, disconnectDB } from "./config/db";
import { env } from "./config/env";
import http from 'node:http'

//Inicializa una instacia de servidor para que se pueda autogestionar
let server: http.Server | undefined;
//en caso de que multiples ctrl+C no haga vainas raras
let isShuttingDown = false;

async function Shutdown(signal:string):Promise<void> {
    if (isShuttingDown) return;
    isShuttingDown= true;    //Solo 1 apagado
    console.log(`Recibida ${signal}. Cerrando servidor`); //Muestra porque se apaga
    try{
        if (server){ // Si existe un servidor
            await new Promise<void>((resolve,reject)=>{
                server?.close((err)=>{
                    if (err){
                        reject(err); //Si manda un error no apagues bruscamente
                        return;
                    }
                    resolve();
                });
            });}
            await disconnectDB(); 
            console.log('Conexión a base de datos cerrada. Saliendo...');
            process.exit(0);
    }catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Error durante el cierre: ${message}`);
    process.exit(1); //Si algo fue mal en el cierre bonito ahora cierre como le de la gana
  }
}


async function startServer():Promise<void> {
    try{
    await  connectDB();
    server = app.listen(env.PORT, () => {
      console.log(`Proyex escuchando en el puerto ${env.PORT} en modo ${env.NODE_ENV}`);
      console.log(`http://localhost:${env.PORT}/`)
    });
    }catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`Error al iniciar el servidor: ${message}`);
        process.exit(1);
    }
}


process.on('SIGINT', () => { //si me hacen Ctrl+C
  void Shutdown('SIGINT');
});

process.on('SIGTERM', () => { //Si algun lao me pide que me apague 
  void Shutdown('SIGTERM');
});

void startServer();