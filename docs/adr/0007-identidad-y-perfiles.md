# ADR-0007 · Cuenta única multi-rol y perfiles con identidad protegida

- **Estado:** Aceptada
- **Fecha:** Sprint 0

## Contexto

Una persona puede querer pedir trabajos y también ofrecerlos. Al mismo tiempo, el Freelancer debe poder operar bajo un **alias**, sin que su nombre real, correo u otros datos aparezcan ante clientes ni en vistas públicas. El alias no puede cambiar libremente una vez que existe historial, porque se perdería la reputación.

## Decisión

- Hay **una sola cuenta por persona** (`users`) con un arreglo `roles`. El frontend ofrece un switch de modo y envía el rol activo en cada petición (ver ADR-0002).
- Los **datos reales** (nombre, correo) viven solo en `users`.
- El Freelancer tiene un **perfil separado** (`freelancerprofiles`) con alias, bio, habilidades y estadísticas. El alias es único sin distinguir mayúsculas y **no se puede cambiar** una vez que el Freelancer tiene acuerdos cerrados.
- Los endpoints públicos identifican al Freelancer por **alias o por el id del perfil**, nunca por el id de usuario.
- Toda respuesta pasa por **DTO** (`toPublicDTO`, `toOwnerDTO`, `toAdminDTO`); nunca se devuelve un documento de Mongoose directamente.
- El administrador es la única excepción y solo ve los datos reales en las vistas de usuarios y de disputas.
- Un usuario no puede ser cliente y Freelancer del mismo acuerdo, ni calificarse a sí mismo.

## Consecuencias

- ✅ El aislamiento de identidad es **estructural**: aunque se olvide filtrar un campo en un endpoint, el perfil público no contiene los datos reales.
- ✅ Una misma cuenta puede operar en ambos modos sin duplicar usuarios ni correos.
- ⚠️ Cada respuesta requiere un DTO y los tests deben comprobar que no se filtran `name`, `email` ni `user`.
- ⚠️ El alias es permanente tras el primer acuerdo cerrado; un error de tipeo exige que el administrador intervenga.
- ⚠️ El alias protege la identidad **pública**, no frente a una orden de una autoridad competente (ver "Consideraciones éticas y legales" en `01-vision.md`).

## Alternativas consideradas

- **Una cuenta distinta por rol**: simple, pero duplica correos y datos, y vuelve confusas la auto-operación y la auto-calificación.
- **Perfil embebido dentro de `users`**: reduce una colección, pero un filtro olvidado en una respuesta puede exponer datos reales.
