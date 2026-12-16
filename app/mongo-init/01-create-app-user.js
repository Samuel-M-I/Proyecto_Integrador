// Se ejecuta una sola vez, cuando el volumen de MongoDB está vacío.
// Crea el usuario de la aplicación con permisos mínimos: lectura y escritura
// solo sobre su base de datos (la API no necesita ser administrador).
const appDb = process.env.MONGO_APP_DB;

db.getSiblingDB(appDb).createUser({
  user: process.env.MONGO_APP_USER,
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: 'readWrite', db: appDb }],
});