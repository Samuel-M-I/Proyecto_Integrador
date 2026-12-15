# ADR-0002 · Autenticación con JWT y rol activo por petición

- **Estado:** Aceptada
- **Fecha:** Sprint 0

## Contexto

La SPA de Angular y la API se despliegan por separado (posiblemente en dominios distintos). Una misma cuenta puede tener varios roles (`client` y `freelancer`) y el frontend ofrece un switch de modo. La API necesita saber, en cada petición, quién es el usuario y **con qué rol está actuando**.

## Decisión

- Al iniciar sesión, la API firma un **JWT** con el payload `{ id, roles }` y una expiración de `8h`.
- El frontend lo envía en `Authorization: Bearer <token>` mediante un interceptor, junto con la cabecera **`X-Active-Role`** que indica el modo activo.
- El middleware `authenticate` verifica el token, **carga el usuario de la base de datos** y rechaza las cuentas desactivadas.
- El middleware `activeRole` valida el modo activo contra los roles del usuario **cargado de la base de datos**, y `authorize(...roles)` decide con ese rol activo, no con todos los roles de la cuenta.
- Las contraseñas se guardan con **bcrypt** (10 rondas).

## Consecuencias

- ✅ Sin sesiones en el servidor: escala horizontalmente sin estado compartido.
- ✅ Como `authenticate` consulta al usuario en cada petición, **desactivar una cuenta surte efecto de inmediato** aunque su token siga vigente. Un cambio de roles hecho por el administrador también aplica al instante.
- ✅ Una cuenta con ambos roles no puede usar los permisos de un modo estando en el otro.
- ⚠️ Cada petición hace una lectura a la base de datos. Es un costo aceptable para un MVP y se puede cachear si llega a pesar.
- ⚠️ Un token no se puede revocar antes de que expire, pero al verificar `active` en cada petición, la desactivación sí queda cubierta. Un refresh token queda como mejora futura.
- ⚠️ Guardar el token en `localStorage` lo expone a XSS. Lo mitigamos con el escapado de Angular y una política CSP vía helmet. La alternativa (cookie httpOnly) queda como mejora futura.

## Alternativas consideradas

- **Sesiones en servidor con cookies**: más sencillas de revocar, pero atan la SPA y la API al mismo dominio y requieren estado compartido.
- **Un token distinto por rol**: obliga a iniciar sesión de nuevo para cambiar de modo; el header resuelve lo mismo sin fricción.
