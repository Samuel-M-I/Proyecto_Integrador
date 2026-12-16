# 03 · Historias de usuario y backlog

> Este archivo se genera a partir de [`backlog.json`](./backlog.json). Para cargarlo en GitHub como issues usa `scripts/crear-backlog.mjs` (ver el README).

## Formato

Cada historia sigue el formato **Como** *rol* **quiero** *acción* **para** *beneficio*, con **criterios de aceptación** verificables, una estimación en **story points** (escala Fibonacci: 1, 2, 3, 5, 8) y una **prioridad**. Las tareas técnicas (`T-xx`) y algunas historias de calidad no siguen el formato de usuario, pero sí tienen criterios.

### Prioridades

Si falta tiempo, el backlog se recorta **de abajo hacia arriba**. El flujo de hitos con su historial de estados nunca se recorta.

| Prioridad | Qué incluye | SP |
|---|---|:-:|
| **Imprescindible** | Sin esto el MVP no funciona: autenticación con roles, perfil con alias, catálogo, flujo completo de hitos, despliegue. | 66 |
| **Importante** | Completa la propuesta de valor: calificaciones, cancelación, indicadores, gestión de cuentas, seguridad y métricas. | 17 |
| **Deseable** | Suma valor pero el MVP se sostiene sin ello: disputas y sus pantallas, test e2e. | 14 |

## Épicas

| Épica | Nombre | Historias | SP |
|---|---|---|---|
| E0 | Sprint 0 · Setup | T-01, T-02, T-03, T-04, T-05, T-06 | 8 |
| E1 | Autenticación y roles | HU-01, HU-02, HU-03, HU-04, HU-05, HU-08 | 15 |
| E2 | Administración y panel | HU-22, HU-23 | 6 |
| E3 | Freelancers | HU-06, HU-07, HU-14 | 10 |
| E4 | Acuerdos | HU-09, HU-10, HU-11, HU-12, HU-13, HU-15, HU-21 | 22 |
| E5 | Reputación | HU-16, HU-19 | 6 |
| E6 | Incidencias | HU-17, HU-18 | 6 |
| E7 | Calidad y DevOps | HU-20, HU-24, HU-25, HU-26, HU-27, HU-28 | 24 |

## Backlog por sprint

### Sprint 0 · Descubrimiento y setup (clase 1) · 8 SP

**Objetivo del sprint:** El equipo tiene la documentación aprobada, el backlog estimado y un repo que corre localmente con Mongo, una API en TypeScript con /health y CI en verde.

#### T-01 · Crear repositorio, ramas y protección de main  `Sprint 0 · Setup` `1 SP` `imprescindible`

> Como equipo quiero un repositorio con main y develop protegidas para trabajar con Pull Requests.

**Criterios de aceptación**
- [ ] Existe el repo en GitHub con main y develop
- [ ] main exige PR y CI en verde antes de fusionar
- [ ] Ambos integrantes tienen acceso

#### T-02 · Levantar MongoDB con docker-compose  `Sprint 0 · Setup` `1 SP` `imprescindible`

> Como desarrollador quiero levantar la base de datos con un solo comando para no instalar Mongo en mi máquina.

**Criterios de aceptación**
- [ ] docker compose up -d levanta mongo y mongo-express
- [ ] mongo-express responde en http://localhost:8081
- [ ] Los datos persisten en un volumen

#### T-03 · Esqueleto de la API en TypeScript con /health  `Sprint 0 · Setup` `2 SP` `imprescindible`

> Como desarrollador quiero una API base en TypeScript conectada a Mongo para empezar a construir módulos.

**Criterios de aceptación**
- [ ] npm run dev levanta la API en el puerto 3000
- [ ] GET /health responde { status: 'ok', db: 'connected' }
- [ ] Las variables de entorno se validan con zod al arrancar
- [ ] tsconfig con strict activado y npm run build compila sin errores
- [ ] .env no se sube al repo; existe .env.example

#### T-04 · Pipeline de CI con lint, tipos y tests  `Sprint 0 · Setup` `2 SP` `imprescindible`

> Como equipo quiero que cada PR ejecute lint, comprobación de tipos y tests para no romper main.

**Criterios de aceptación**
- [ ] GitHub Actions corre en push y pull_request
- [ ] El job ejecuta npm ci, npm run lint, tsc --noEmit y npm test
- [ ] El badge de CI aparece en el README

#### T-05 · Tablero y backlog cargado  `Sprint 0 · Setup` `1 SP` `imprescindible`

> Como Scrum Master quiero el backlog en GitHub Projects para que el equipo vea el avance.

**Criterios de aceptación**
- [ ] Existe un Project con las columnas Backlog, Ready, In progress, Review y Done
- [ ] Las historias están cargadas con épica, sprint, story points y prioridad
- [ ] Están creados los milestones de los sprints

#### T-06 · Esqueleto de Angular  `Sprint 0 · Setup` `1 SP` `imprescindible`

> Como desarrollador quiero un proyecto Angular base para empezar a construir las pantallas.

**Criterios de aceptación**
- [ ] Existe app/web con un proyecto Angular standalone y Angular Material instalado
- [ ] npm start levanta la app en http://localhost:4200
- [ ] npm run build compila sin errores
- [ ] npm test ejecuta las pruebas unitarias y pasan
- [ ] .gitignore cubre node_modules y .angular

### Sprint 1 · Identidad y perfiles (clase 2) · 20 SP

**Objetivo del sprint:** Una persona puede registrarse como cliente, Freelancer o ambos, iniciar sesión y cambiar de modo; el Freelancer publica su perfil con alias y aparece en el catálogo público.

#### HU-01 · Crear el administrador con un seed  `Autenticación y roles` `1 SP` `imprescindible`

> Como administrador quiero que exista mi cuenta inicial para poder entrar y gestionar la plataforma.

**Criterios de aceptación**
- [ ] npm run seed crea un usuario con roles ['admin'] si no existe
- [ ] Las credenciales salen de variables de entorno
- [ ] Ejecutarlo dos veces no duplica el usuario

#### HU-02 · Registro como cliente, Freelancer o ambos  `Autenticación y roles` `3 SP` `imprescindible`

> Como persona que pide o ofrece trabajos quiero registrarme eligiendo mi rol para usar la plataforma.

**Criterios de aceptación**
- [ ] POST /api/auth/register acepta roles con client, freelancer o ambos (al menos uno)
- [ ] Pedir el rol admin devuelve 400
- [ ] Un correo duplicado devuelve 409
- [ ] La contraseña tiene mínimo 8 caracteres y se guarda con hash bcrypt
- [ ] Responde 201 con token y { id, name, roles } sin la contraseña

#### HU-03 · Iniciar sesión  `Autenticación y roles` `3 SP` `imprescindible`

> Como usuario quiero iniciar sesión con correo y contraseña para acceder a la plataforma.

**Criterios de aceptación**
- [ ] POST /api/auth/login devuelve un token JWT con id y roles, y { id, name, roles }
- [ ] Las credenciales inválidas devuelven 401 con un mensaje genérico
- [ ] Un usuario desactivado recibe 403
- [ ] La contraseña nunca se devuelve en la respuesta

#### HU-04 · Consultar mi sesión  `Autenticación y roles` `1 SP` `imprescindible`

> Como usuario autenticado quiero obtener mis datos para que el frontend sepa quién soy y qué roles tengo.

**Criterios de aceptación**
- [ ] GET /api/auth/me con un token válido devuelve { id, name, email, roles }
- [ ] Sin token o con un token inválido devuelve 401
- [ ] Una cuenta desactivada con un token vigente recibe 403

#### HU-05 · Rol activo en cada petición  `Autenticación y roles` `2 SP` `imprescindible`

> Como usuario con más de un rol quiero indicar con cuál actúo en cada petición para que la API aplique solo los permisos de ese modo.

**Criterios de aceptación**
- [ ] El middleware lee la cabecera X-Active-Role
- [ ] Si falta o no pertenece a los roles del usuario, responde 403
- [ ] authorize(...roles) decide con el rol activo y no con todos los roles de la cuenta
- [ ] Un test comprueba que una cuenta client + freelancer no puede usar una ruta de Freelancer en modo client

#### HU-06 · Perfil de Freelancer (API)  `Freelancers` `3 SP` `imprescindible`

> Como Freelancer quiero crear y editar mi perfil con alias, bio y habilidades para darme a conocer sin mostrar mi nombre real.

**Criterios de aceptación**
- [ ] PUT /api/freelancers/me (rol activo freelancer) crea o edita el perfil
- [ ] El alias es obligatorio y único sin distinguir mayúsculas (409 si está tomado)
- [ ] El alias no se puede cambiar si el Freelancer ya tiene acuerdos cerrados (409)
- [ ] GET /api/freelancers/me devuelve mi perfil
- [ ] Ninguna respuesta incluye name, email ni user

#### HU-07 · Catálogo público de Freelancers (API)  `Freelancers` `2 SP` `imprescindible`

> Como cliente quiero ver el catálogo de Freelancers con su alias, habilidades y calificación para elegir en quién confiar.

**Criterios de aceptación**
- [ ] GET /api/freelancers con paginación y filtros ?skill= y ?q=
- [ ] ?sort=rating ordena por calificación
- [ ] GET /api/freelancers/:alias devuelve alias, bio, skills y stats
- [ ] Un test comprueba que las respuestas no incluyen name, email ni user
- [ ] Cualquier rol autenticado puede consultarlo

#### HU-08 · Registro, login, layout y switch de modo (UI)  `Autenticación y roles` `5 SP` `imprescindible`

> Como usuario quiero pantallas de registro e inicio de sesión y un menú acorde a mi modo para usar la app.

**Criterios de aceptación**
- [ ] Formularios reactivos con validaciones; el registro permite elegir uno o dos roles
- [ ] El token se guarda y un interceptor envía Authorization y X-Active-Role en cada petición
- [ ] Un 401 redirige al login
- [ ] El switch de modo solo aparece si la cuenta tiene más de un rol y cambia el menú lateral
- [ ] authGuard y roleGuard protegen las rutas

### Sprint 2 · Acuerdos y hitos (clase 3) · 20 SP

**Objetivo del sprint:** Un cliente encuentra a un Freelancer, le envía una solicitud y ambos llevan el acuerdo por los hitos de pago y la entrega, con historial de estados.

#### HU-09 · Crear solicitud de trabajo (API)  `Acuerdos` `3 SP` `imprescindible`

> Como cliente quiero enviar una solicitud de trabajo a un Freelancer con un monto propuesto para iniciar un acuerdo.

**Criterios de aceptación**
- [ ] POST /api/agreements exige freelancer (alias), title, description y amount (entero mayor que 0)
- [ ] dueDate es opcional y no puede estar en el pasado
- [ ] El cliente se toma del token, nunca del cuerpo de la petición
- [ ] Si el cliente es el mismo Freelancer responde 403
- [ ] Un alias inexistente responde 404
- [ ] El estado inicial es PENDIENTE y history tiene su primera entrada

#### HU-10 · Aceptar o rechazar una solicitud (API)  `Acuerdos` `2 SP` `imprescindible`

> Como Freelancer quiero aceptar o rechazar una solicitud entrante para decidir qué trabajos tomo.

**Criterios de aceptación**
- [ ] POST /api/agreements/:id/accept pasa de PENDIENTE a ACEPTADO
- [ ] POST /api/agreements/:id/reject pasa de PENDIENTE a RECHAZADO
- [ ] Solo lo puede usar el Freelancer destinatario
- [ ] Desde cualquier otro estado responde 409
- [ ] Cada cambio queda registrado en history

#### HU-11 · Hitos de pago y máquina de estados (API)  `Acuerdos` `5 SP` `imprescindible`

> Como cliente y Freelancer quiero confirmar cada etapa del pago para avanzar el acuerdo sin ambigüedades.

**Criterios de aceptación**
- [ ] Existen los endpoints milestones/1a, 1b, 3a y 3b con el rol y el estado de origen de la tabla de transiciones de docs/06-api.md
- [ ] Un salto de estado o un rol incorrecto es rechazado (409 o 403)
- [ ] Las transiciones válidas viven en un único archivo agreements.states.ts
- [ ] Cada transición guarda from, to, by y at en history
- [ ] El service calcula deposit = ceil(amount / 2) y balance = amount - deposit
- [ ] Hay tests de todas las transiciones válidas y de las inválidas

#### HU-12 · Entregable por enlace (API)  `Acuerdos` `2 SP` `imprescindible`

> Como Freelancer quiero cargar el enlace del entregable para dejar constancia de mi trabajo.

**Criterios de aceptación**
- [ ] POST /api/agreements/:id/deliverable con { url, note? } solo en estado EN_PROGRESO y pasa a ENTREGADO
- [ ] url debe ser una dirección http o https válida
- [ ] GET /api/agreements/:id/deliverables lo pueden usar los participantes y el administrador
- [ ] Un usuario ajeno al acuerdo recibe 404

#### HU-13 · Consultar acuerdos y su trazabilidad (API)  `Acuerdos` `3 SP` `imprescindible`

> Como cliente o Freelancer quiero ver mis acuerdos y su historial para saber en qué etapa está cada uno.

**Criterios de aceptación**
- [ ] GET /api/agreements filtra por ?status y devuelve solo los acuerdos del usuario según su rol activo (el administrador ve todos)
- [ ] GET /api/agreements/:id incluye el history completo
- [ ] Un usuario que no es parte recibe 404
- [ ] El cliente ve al Freelancer solo por su alias (un test comprueba que no salen name, email ni user)
- [ ] Las listas son paginadas

#### HU-14 · Catálogo, perfil y solicitud de trabajo (UI)  `Freelancers` `5 SP` `imprescindible`

> Como cliente quiero explorar el catálogo, ver el perfil de un Freelancer y solicitarle un trabajo desde la interfaz.

**Criterios de aceptación**
- [ ] Lista del catálogo con búsqueda y filtro por habilidad
- [ ] Vista del perfil público con alias, habilidades, calificación e historial
- [ ] Formulario de solicitud con validaciones (el monto debe ser mayor que 0)
- [ ] El Freelancer tiene un formulario para crear y editar su propio perfil
- [ ] Se muestran mensajes de éxito y error (snackbar), por ejemplo cuando el alias ya está tomado

### Sprint 3 · Reputación, incidencias y calidad (clase 4) · 24 SP

**Objetivo del sprint:** Las partes avanzan el acuerdo desde su panel y se califican al cierre; se pueden abrir y resolver disputas, y la lógica de estados y permisos está cubierta por pruebas.

#### HU-15 · Panel de acuerdos con acciones por hito (UI)  `Acuerdos` `5 SP` `imprescindible`

> Como cliente o Freelancer quiero un panel con mis acuerdos y botones para cada hito para avanzar el acuerdo desde la interfaz.

**Criterios de aceptación**
- [ ] Lista de acuerdos con su estado y filtro por estado
- [ ] Detalle con la línea de tiempo del history
- [ ] Solo se muestran las acciones que corresponden al rol activo y al estado del acuerdo
- [ ] Formulario para cargar el enlace del entregable
- [ ] Los errores 409 se muestran al usuario con un mensaje claro

#### HU-16 · Calificar tras el cierre (API)  `Reputación` `3 SP` `importante`

> Como cliente o Freelancer quiero calificar a la otra parte cuando el acuerdo se cierra para construir reputación.

**Criterios de aceptación**
- [ ] POST /api/agreements/:id/rating con { score: 1 a 5, comment? } solo en estado CERRADO (409 en otro caso)
- [ ] Cada parte puede calificar una sola vez por acuerdo (409 si repite)
- [ ] La calificación no se puede editar
- [ ] Nadie puede calificarse a sí mismo ni calificar un acuerdo ajeno
- [ ] El rating y el conteo del perfil del Freelancer se recalculan con una agregación

#### HU-17 · Abrir una disputa (API)  `Incidencias` `3 SP` `deseable`

> Como cliente o Freelancer quiero abrir una incidencia sobre un acuerdo para pausarlo y pedir la revisión del administrador.

**Criterios de aceptación**
- [ ] POST /api/agreements/:id/disputes con { reason } solo desde EN_PROGRESO, ENTREGADO o SALDO_REPORTADO
- [ ] El acuerdo pasa a EN_DISPUTA y la disputa guarda previousStatus
- [ ] Mientras esté EN_DISPUTA los endpoints de hito responden 409
- [ ] Solo los participantes pueden abrirla

#### HU-18 · Revisar y resolver disputas (API)  `Incidencias` `3 SP` `deseable`

> Como administrador quiero revisar y resolver disputas para cerrar o cancelar el acuerdo con una decisión registrada.

**Criterios de aceptación**
- [ ] GET /api/disputes?status=open y GET /api/disputes/:id solo para admin (los demás reciben 403)
- [ ] El detalle de la disputa incluye los datos reales de las partes
- [ ] POST /api/disputes/:id/resolve con { outcome: CERRADO o CANCELADO, text }
- [ ] La disputa queda resolved con resolvedBy y resolvedAt, y el acuerdo pasa al estado elegido
- [ ] Resolver una disputa ya resuelta responde 409

#### HU-19 · Pantallas de calificación y disputas (UI)  `Reputación` `3 SP` `deseable`

> Como usuario quiero calificar y reportar incidencias desde la interfaz, y como administrador resolverlas.

**Criterios de aceptación**
- [ ] Formulario de calificación (1 a 5 y comentario) cuando el acuerdo está CERRADO
- [ ] Botón y formulario para abrir una disputa según el estado
- [ ] Pantalla de administración con la cola de disputas y el formulario de resolución
- [ ] La calificación se refleja en el perfil público del Freelancer

#### HU-20 · Tests de integración y unitarios con cobertura  `Calidad y DevOps` `5 SP` `imprescindible`

> Como equipo quiero tests automáticos para refactorizar sin miedo.

**Criterios de aceptación**
- [ ] Tests con supertest y mongodb-memory-server para auth, rol activo, freelancers y agreements
- [ ] Tests unitarios de la máquina de estados y de los DTO de privacidad
- [ ] Tests unitarios de al menos 2 servicios o componentes de Angular
- [ ] Cobertura mínima del 60% en la API
- [ ] El CI falla si fallan los tests

#### HU-21 · Cancelar un acuerdo antes del anticipo (API)  `Acuerdos` `2 SP` `importante`

> Como cliente o Freelancer quiero cancelar un acuerdo antes de que se confirme el anticipo para salir sin fricción.

**Criterios de aceptación**
- [ ] POST /api/agreements/:id/cancel funciona desde PENDIENTE, ACEPTADO y ANTICIPO_REPORTADO
- [ ] Desde EN_PROGRESO o más allá responde 409 e indica que se debe abrir una incidencia
- [ ] Solo lo pueden usar los participantes
- [ ] La cancelación queda registrada en history

### Sprint 4 · Producción (clase 5) · 25 SP

**Objetivo del sprint:** La plataforma está desplegada con URL pública, tiene panel de indicadores, métricas y logs, y el flujo completo se prueba de punta a punta.

#### HU-22 · Panel de indicadores  `Administración y panel` `3 SP` `importante`

> Como administrador o Freelancer quiero un resumen de indicadores para saber cómo va la actividad.

**Criterios de aceptación**
- [ ] El administrador ve acuerdos por estado, usuarios activos y disputas abiertas
- [ ] El Freelancer ve solo sus acuerdos activos, completados y su rating
- [ ] GET /api/dashboard usa un aggregation pipeline de Mongo
- [ ] El cliente recibe 403

#### HU-23 · Gestionar cuentas (administrador)  `Administración y panel` `3 SP` `importante`

> Como administrador quiero crear, editar y desactivar cuentas para controlar quién usa la plataforma.

**Criterios de aceptación**
- [ ] POST, GET y PATCH /api/users solo para admin (los demás reciben 403)
- [ ] GET /api/users filtra por ?role= y ?active=
- [ ] PATCH no permite cambiar la contraseña
- [ ] PATCH /api/users/:id/deactivate y /activate cambian active sin borrar la cuenta
- [ ] Una cuenta desactivada no puede iniciar sesión ni usar su token vigente
- [ ] Pantalla básica de administración de cuentas

#### HU-24 · Revisión de seguridad (OWASP básico)  `Calidad y DevOps` `3 SP` `importante`

> Como equipo quiero que los datos de la plataforma, y la identidad de los Freelancers, estén protegidos.

**Criterios de aceptación**
- [ ] helmet, CORS restringido y rate limit en /auth
- [ ] No hay secretos en el repo
- [ ] Validación de entrada con zod en todos los endpoints
- [ ] npm audit sin vulnerabilidades altas
- [ ] Una prueba comprueba que pedir un acuerdo ajeno devuelve 404 o 403

#### HU-25 · Dockerizar API y frontend  `Calidad y DevOps` `3 SP` `imprescindible`

> Como equipo quiero imágenes Docker para desplegar igual en cualquier entorno.

**Criterios de aceptación**
- [ ] Dockerfile multi-stage para la web (servida con nginx)
- [ ] Dockerfile multi-stage para la API que compila con tsc y corre con usuario no root
- [ ] docker compose up levanta todo el stack

#### HU-26 · Despliegue en producción con CD  `Calidad y DevOps` `5 SP` `imprescindible`

> Como equipo quiero que la plataforma esté disponible en internet con una URL pública.

**Criterios de aceptación**
- [ ] Base de datos en MongoDB Atlas
- [ ] API y web desplegadas en Railway
- [ ] Los secretos se configuran en la plataforma y no en el repo
- [ ] Se despliega automáticamente al hacer merge a main
- [ ] La URL pública responde y el flujo básico funciona en producción

#### HU-27 · Métricas, logs y health checks  `Calidad y DevOps` `3 SP` `importante`

> Como equipo quiero monitorear la API en producción para detectar problemas.

**Criterios de aceptación**
- [ ] GET /metrics con prom-client (petición y duración por ruta)
- [ ] Logs estructurados en JSON (pino)
- [ ] /health verifica la conexión a la base de datos
- [ ] El monitoreo reporta la disponibilidad de la aplicación

#### HU-28 · Test e2e del flujo principal  `Calidad y DevOps` `5 SP` `deseable`

> Como equipo quiero un test end-to-end del flujo completo de un acuerdo.

**Criterios de aceptación**
- [ ] Test con Playwright: registro de cliente, solicitud, aceptación del Freelancer, hitos, entrega y cierre
- [ ] Corre contra la app levantada localmente
- [ ] Está documentado en el README cómo ejecutarlo

---
**Total del backlog:** 34 ítems · 97 story points.
