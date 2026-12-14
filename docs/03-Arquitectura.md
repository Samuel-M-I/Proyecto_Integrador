# 03 Arquitectura

## Vista general

TutoNet es una aplicacion desarrollada en MEAN organizada como monorepo.
- Documentación: ``docs/``.
- Codigo: ``app/``.
  - Backend: ``app/api/``.
  - Frontend: ``app/web/``
> El frontend y el backend se construyen y despliegan por separado

```mermaid
flowchart LR
    U["👤 Usuario<br/>(navegador)"] -->|HTTPS| W["app/web/<br/>Angular SPA<br/>(nginx)"]
    W -->|"REST + JSON<br/>Authorization: Bearer JWT"| A["app/api/<br/>Node.js + Express"]
    A -->|Mongoose| M[("MongoDB")]
    A -->|/metrics| P["Prometheus / Grafana<br/>(Sprint 4)"]
    GH["GitHub Actions<br/>CI/CD"] -.->|build + deploy| W
    GH -.->|build + deploy| A
```

# 03 Arquitectura

## Stack

| Capa | Tecnología | Por qué |
|---|---|---|
| Lenguaje | TypeScript (frontend y backend) | Tipado de punta a punta; los estados del acuerdo y los roles se modelan como tipos y el compilador avisa si falta un caso |
| Frontend | Angular (standalone, signals) + Angular Material | Componentes autocontenidos, estado simple con signals y UI consistente sin diseñar desde cero |
| Backend | Node.js 22 + Express 5 | Ligero y conocido por el equipo; Express 5 captura los errores de handlers async sin código extra |
| Base de datos | MongoDB 7 + Mongoose | Los acuerdos y su historial de hitos encajan como documentos; esquema flexible mientras el MVP evoluciona |
| Validación | zod | Un solo esquema valida la entrada y genera el tipo TypeScript (`z.infer`) |
| Autenticación | JWT + bcrypt | Sesión sin estado y contraseñas con hash; el token lleva el arreglo de roles del usuario |
| Tests API | Jest (ts-jest) + supertest + mongodb-memory-server | Pruebas de integración reales sin depender de una base externa |
| Tests web | Vitest (unitarios) + Playwright (e2e) | Rápidos en lo unitario y con flujo completo en navegador |
| Contenedores | Docker + docker-compose | Mismo entorno local para todo el equipo |
| CI/CD | GitHub Actions | Lint, tests y build en cada push; despliegue automático desde `main` |
| Despliegue | Railway (API + web) + MongoDB Atlas | URL pública sin administrar servidores |
| Observabilidad | prom-client + pino | Métricas de disponibilidad y logs estructurados (requisito del MVP: monitoreo básico) |

## Arquitectura del backend: módulos por dominio

Cada dominio tiene su propia carpeta con **rutas → controlador → servicio → modelo**. Así cada integrante del equipo puede trabajar en un módulo sin pisar a los demás.

```
app/api/
├── src/
│   ├── config/
│   │   ├── env.ts              # valida variables de entorno con zod
│   │   └── db.ts               # conexión a MongoDB
│   ├── middlewares/
│   │   ├── authenticate.ts     # verifica JWT, carga el usuario y rechaza cuentas desactivadas
│   │   ├── activeRole.ts       # lee el modo activo (header X-Active-Role) y lo valida contra user.roles
│   │   ├── authorize.ts        # authorize('client') / authorize('tutor', 'freelancer')
│   │   ├── validate.ts         # valida body, params y query con zod
│   │   └── errorHandler.ts
│   ├── utils/                  # AppError, logger (pino), metrics (prom-client)
│   ├── types/
│   │   ├── express.d.ts        # extiende Request con user y activeRole
│   │   └── roles.ts            # type Role = 'admin' | 'tutor' | 'freelancer' | 'client'
│   ├── modules/
│   │   ├── auth/               # register, login, me
│   │   ├── users/              # cuentas, roles, activar/desactivar (admin) + modelo User
│   │   ├── tutors/             # perfil de tutor, disponibilidad, catálogo
│   │   ├── freelancers/        # perfil con alias, bio, skills, catálogo público
│   │   ├── agreements/         # solicitud → acuerdo, estados e hitos de pago
│   │   ├── deliverables/       # carga de entregables / asesoría dada
│   │   ├── ratings/            # calificaciones posteriores al cierre
│   │   ├── disputes/           # incidencias y su resolución por el administrador
│   │   └── metrics/            # dashboard de indicadores
│   ├── scripts/
│   │   └── seed.ts             # crea el administrador
│   ├── app.ts                  # crea la app de Express (sin listen → testeable)
│   └── server.ts               # conecta a la base de datos y llama a listen
├── tsconfig.json               # strict: true
└── package.json                # dev: tsx watch · build: tsc · start: node dist/server.js
```

Cada módulo tiene la misma forma. Ejemplo con `agreements`:

```
agreements/
├── agreements.routes.ts
├── agreements.controller.ts
├── agreements.service.ts       # reglas de negocio
├── agreements.model.ts         # esquema Mongoose + interfaz del documento
├── agreements.schema.ts        # esquemas zod y tipos derivados
├── agreements.states.ts        # máquina de estados y transiciones válidas
├── agreements.dto.ts           # qué campos salen hacia cada tipo de usuario
└── agreements.test.ts
```

| Capa | Responsabilidad | No debe |
|---|---|---|
| `*.routes.ts` | Definir el verbo y la URL, aplicar middlewares (auth, rol activo, validate) | Tener lógica de negocio |
| `*.controller.ts` | Leer `req` y responder con `res` | Hablar directamente con Mongoose |
| `*.service.ts` | Reglas de negocio (propiedad de datos, solapamiento de horarios, transiciones) | Conocer `req` y `res` |
| `*.model.ts` | Esquema, validaciones e índices | Contener reglas de negocio |
| `*.schema.ts` | Contrato de entrada (zod) y tipos inferidos | — |
| `*.dto.ts` | Transformar documentos en respuestas según quién consulta | Exponer campos que no se deban ver |

### Decisiones de diseño

1. **Una sola máquina de estados.** Las transiciones válidas viven solo en `agreements.states.ts`, y el servicio es el único que cambia el estado. Así la regla "secuencia estricta sin saltos" se garantiza en un único lugar y se prueba fácil.
2. **Multi-rol con modo activo.** El JWT lleva el arreglo `roles`. El frontend envía el modo activo en el header `X-Active-Role`; `activeRole` lo valida contra ese arreglo y `authorize` decide con el rol activo, no con todos los roles del usuario.
3. **Privacidad en la capa de salida.** Los DTO (`toPublicDTO`, `toOwnerDTO`, `toAdminDTO`) son la única forma de responder. Nunca se devuelve un documento de Mongoose directamente; así no se filtran nombre ni correo del Freelancer por olvido.
4. **Reglas de propiedad en el servicio, no en las rutas.** Aplican el "solo sus propios datos" (🔒), la no auto-operación, la no auto-calificación y el no solapamiento de asesorías.
5. **`users` es dueño de la identidad; `tutors` y `freelancers` son perfiles separados.** El perfil de Freelancer guarda `userId` como dato interno que nunca se serializa; así una misma cuenta puede tener ambos perfiles sin que se correlacionen públicamente.
6. **Tipos compartidos desde zod.** Cada tipo de entrada se obtiene con `z.infer<typeof schema>`; no se escriben interfaces duplicadas a mano.
7. **Desactivar, no borrar.** Los usuarios llevan un campo `active`; `authenticate` rechaza cuentas desactivadas en cada petición.

### Máquina de estados del acuerdo

Propuesta de estados. Los de la regla de negocio original son `EN_PROGRESO`, `ENTREGADO`, `CERRADO` y `EN_DISPUTA`; los demás cubren los huecos de la etapa inicial y las cancelaciones.

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE: Cliente crea solicitud
    PENDIENTE --> RECHAZADO: Proveedor rechaza
    PENDIENTE --> ACEPTADO: Proveedor acepta
    ACEPTADO --> ANTICIPO_REPORTADO: Hito 1A (cliente)
    ACEPTADO --> CANCELADO: Cancelación sin fricción
    ANTICIPO_REPORTADO --> EN_PROGRESO: Hito 1B (proveedor)
    ANTICIPO_REPORTADO --> CANCELADO: Cancelación sin fricción
    EN_PROGRESO --> ENTREGADO: Hito 2 (proveedor)
    ENTREGADO --> SALDO_REPORTADO: Hito 3A (cliente)
    SALDO_REPORTADO --> CERRADO: Hito 3B (proveedor)
    EN_PROGRESO --> EN_DISPUTA: Incidencia
    ENTREGADO --> EN_DISPUTA: Incidencia
    SALDO_REPORTADO --> EN_DISPUTA: Incidencia
    EN_DISPUTA --> CERRADO: Resolución del administrador
    EN_DISPUTA --> CANCELADO: Resolución del administrador
    CERRADO --> [*]
```

Al resolverse una disputa, el administrador registra la resolución y el acuerdo pasa a `CERRADO` o `CANCELADO`. Pendiente por decidir: si también puede reanudarse en el estado donde se pausó.

### Flujo de una petición

Ejemplo: el cliente reporta el envío del 50 % inicial (hito 1A).

```mermaid
sequenceDiagram
    participant C as Cliente (Angular)
    participant R as Router Express
    participant MW as Middlewares
    participant S as AgreementsService
    participant DB as MongoDB
    C->>R: POST /api/agreements/:id/milestones/1a (Bearer token + X-Active-Role: client)
    R->>MW: authenticate → activeRole → authorize('client') → validate(schema)
    MW-->>C: 401 / 403 / 400 si falla
    MW->>S: agreementsService.reportDeposit(id, user)
    S->>DB: busca el acuerdo
    S->>S: verifica propiedad y transición válida (states.ts)
    S->>DB: guarda nuevo estado + registro del hito
    DB-->>S: documento
    S-->>C: 200 { agreement } (a través del DTO del cliente)
    Note over MW,C: Cualquier error lanzado termina en errorHandler → { message }
```

### Endpoints principales por módulo

Prefijo `/api`. El rol indica el modo activo requerido.

| Módulo | Endpoint | Rol | Descripción |
|---|---|---|---|
| auth | `POST /auth/register` | público | Crea la cuenta con uno o más roles |
| auth | `POST /auth/login` · `GET /auth/me` | público · autenticado | Inicio de sesión y datos propios |
| users | `GET/PATCH /users`, `PATCH /users/:id/active` | admin | Gestión de cuentas, roles y suspensión |
| tutors | `GET /tutors`, `GET /tutors/:id` | todos | Catálogo y horarios disponibles |
| tutors | `PUT /tutors/me`, `PUT /tutors/me/availability` | tutor | Editar perfil y disponibilidad |
| freelancers | `GET /freelancers`, `GET /freelancers/:alias` | todos | Catálogo público (solo alias e historial) |
| freelancers | `PUT /freelancers/me` | freelancer | Editar alias, bio y skills |
| agreements | `POST /agreements` | client | Crear solicitud de asesoría o trabajo |
| agreements | `GET /agreements`, `GET /agreements/:id` | participantes, admin | Detalle, estado y trazabilidad |
| agreements | `POST /agreements/:id/accept` · `/reject` | tutor / freelancer | Aceptar o rechazar solicitud entrante |
| agreements | `POST /agreements/:id/milestones/1a` · `/3a` | client | Reportar anticipo y confirmar conformidad con saldo |
| agreements | `POST /agreements/:id/milestones/1b` · `/3b` | tutor / freelancer | Confirmar recepción del anticipo y cerrar |
| agreements | `POST /agreements/:id/cancel` | participantes | Solo antes de confirmar el anticipo |
| deliverables | `POST /agreements/:id/deliverable` | tutor / freelancer | Hito 2: cargar entregable o marcar asesoría dada |
| ratings | `POST /agreements/:id/rating` | participantes | Una sola calificación, solo con acuerdo `CERRADO` |
| disputes | `POST /agreements/:id/disputes` | participantes | Abrir incidencia (pasa a `EN_DISPUTA`) |
| disputes | `GET /disputes`, `POST /disputes/:id/resolve` | admin | Revisar y resolver |
| metrics | `GET /metrics/dashboard` | admin, tutor, freelancer | Indicadores del sistema o propios |
| metrics | `GET /metrics` | interno | Endpoint de prom-client para monitoreo |

> Los nombres de rutas son una propuesta; lo importante es que coincidan con la matriz de permisos de `02-roles-permisos.md`.

## Arquitectura del frontend

```
app/web/src/app/
├── core/         # AuthService, ActiveRoleService, interceptores, guards, modelos (interfaces)
├── shared/       # componentes y pipes reutilizables (tarjeta de perfil, estado del acuerdo, calificación)
├── layout/       # shell con toolbar, sidenav según el rol activo y switch de modo
└── features/     # una carpeta por pantalla o dominio, cargadas con lazy loading
    ├── auth/  catalog/  tutor-profile/  freelancer-profile/
    ├── agreements/  availability/  ratings/  disputes/
    ├── dashboard/  admin/
```

- **Componentes standalone** y **signals** para el estado.
- **Lazy loading** por feature (`loadComponent` y `loadChildren`).
- **Switch de modo:** un signal `activeRole` en `ActiveRoleService` decide qué menú y qué pantallas se muestran, y se envía en cada petición.
- **`authInterceptor`**: agrega el token y el header `X-Active-Role`; si recibe un 401, cierra la sesión.
- **`authGuard` y `roleGuard(...roles)`** protegen las rutas según el modo activo. Recordatorio: el frontend **oculta**, pero el backend es el que **protege**.
- **Privacidad en la UI:** las vistas públicas solo muestran el alias; el nombre real nunca llega al cliente porque el backend no lo envía.

## Entornos

| Entorno | Base de datos | Cómo se levanta |
|---|---|---|
| Local | Mongo en Docker (`docker compose up -d` dentro de `app/`) | `npm run dev` en `app/api/` y `npm start` en `app/web/` |
| Test / CI | mongodb-memory-server | `npm test` |
| Producción | MongoDB Atlas | Railway, despliegue automático desde `main` |

## Pipeline de CI/CD

1. **Pull request:** lint + `tsc --noEmit` + tests de API y web.
2. **Merge a `main`:** build de API (`tsc`) y web, y despliegue automático a Railway.
3. **Después del despliegue:** verificación de salud en `/health`; el monitoreo lee `/api/metrics`.

## Convenciones

- Códigos de rol en minúscula: `admin`, `tutor`, `freelancer`, `client`.
- Estados del acuerdo en `MAYÚSCULAS_CON_GUION_BAJO`.
- Archivos de módulo con el patrón `<modulo>.<capa>.ts`.
- Errores de negocio lanzados con `AppError(status, message)`; solo `errorHandler` responde errores.
- Nada de `any`: si hace falta, se tipa con zod o con una interfaz.
- Variables de entorno solo desde `config/env.ts`, nunca con `process.env` directo en los módulos.