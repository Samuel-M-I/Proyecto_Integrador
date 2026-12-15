# 05 · Contrato de la API

- **Base URL local:** `http://localhost:3000`
- **Formato:** JSON
- **Autenticación:** cabecera `Authorization: Bearer <token>` en todas las rutas, salvo las marcadas como 🌐 públicas.
- **Rol activo:** cabecera `X-Active-Role: admin | freelancer | client` en toda ruta que exija un rol. Debe ser uno de los roles de la cuenta; si falta o no pertenece al usuario, responde `403`.

## Convenciones

| Situación | Código | Cuerpo |
|---|---|---|
| OK | `200` | recurso o lista |
| Creado | `201` | recurso creado |
| Datos inválidos (zod) o id mal formado | `400` | `{ message, errors?: [{ field, message }] }` |
| Sin token o token inválido | `401` | `{ message }` |
| Rol sin permiso, rol activo inválido, cuenta desactivada, o acción sobre datos ajenos o propios no permitida (auto-operación) | `403` | `{ message }` |
| No existe (o no es visible para quien consulta) | `404` | `{ message }` |
| Duplicado (correo, alias, calificación) o transición de estado no válida | `409` | `{ message }` |
| Error inesperado | `500` | `{ message: 'Error interno' }` (sin detalles) |

- Las listas aceptan `?page=1&limit=20` y responden `{ data: [...], total, page, limit }`.
- Los montos son enteros en COP (`amount > 0`).
- Los estados del acuerdo viajan siempre en `MAYÚSCULAS_CON_GUION_BAJO`.
- **Privacidad:** ninguna respuesta pública ni dirigida al cliente incluye `name`, `email` ni `user` del Freelancer; solo su alias y el id de su perfil. Solo el administrador recibe los datos reales, y únicamente en los endpoints de usuarios y de disputas.

## Endpoints

> La columna **Sprint** es una propuesta de orden de construcción; ajústala a tu plan.

### Sistema

| Método | Ruta | Roles | Sprint | Descripción |
|---|---|---|:-:|---|
| GET | `/health` | 🌐 | 0 | Estado de la API y de la base de datos |
| GET | `/metrics` | 🌐 (interno) | 4 | Métricas en formato Prometheus |

### Auth (`/api/auth`)

| Método | Ruta | Roles | Sprint | Body / Query | Respuesta |
|---|---|---|:-:|---|---|
| POST | `/register` | 🌐 | 1 | `{ name, email, password, phone?, roles }` con `roles` ⊆ `['client','freelancer']` | `201 { token, user: { id, name, roles } }` · 409 correo ya registrado |
| POST | `/login` | 🌐 | 1 | `{ email, password }` | `{ token, user: { id, name, roles } }` · 401 credenciales inválidas · 403 usuario desactivado |
| GET | `/me` | todos | 1 | — | `{ id, name, email, roles }` |

> `admin` nunca se asigna por `/register`; solo el script *seed* o otro administrador lo crea.

### Usuarios (`/api/users`)

| Método | Ruta | Roles | Sprint | Notas |
|---|---|---|:-:|---|
| GET | `/` | admin | 1 | `?role=freelancer&active=true` |
| POST | `/` | admin | 1 | `{ name, email, password, roles }` |
| PATCH | `/:id` | admin | 1 | Editar nombre, teléfono y roles. No permite cambiar la contraseña |
| PATCH | `/:id/deactivate` | admin | 1 | `active = false` (no se borra) |
| PATCH | `/:id/activate` | admin | 1 | `active = true` |

### Freelancers (`/api/freelancers`)

| Método | Ruta | Roles | Sprint | Notas |
|---|---|---|:-:|---|
| GET | `/` | todos | 1 | Catálogo público. `?skill=angular&q=texto&sort=rating` |
| GET | `/:alias` | todos | 1 | Perfil público: alias, bio, skills, `stats` e historial |
| GET | `/me` | freelancer | 1 | Mi perfil (incluye si el alias está bloqueado) |
| PUT | `/me` | freelancer | 1 | `{ alias, bio?, skills? }` crea o edita el perfil · 409 alias duplicado o alias bloqueado por historial |

### Acuerdos (`/api/agreements`)

| Método | Ruta | Roles | Sprint | Notas |
|---|---|---|:-:|---|
| POST | `/` | client | 2 | `{ freelancer: <alias>, title, description, amount, dueDate? }` → `201` con estado `PENDIENTE` · 403 si el cliente es el mismo Freelancer |
| GET | `/` | todos | 2 | `?status=EN_PROGRESO`. Cliente y Freelancer ven solo los suyos; admin ve todos |
| GET | `/:id` | participantes, admin | 2 | Incluye `history` (trazabilidad) · 404 si no es parte |
| POST | `/:id/accept` | freelancer | 2 | `PENDIENTE → ACEPTADO` |
| POST | `/:id/reject` | freelancer | 2 | `PENDIENTE → RECHAZADO` |
| POST | `/:id/cancel` | client, freelancer | 2 | Solo antes de confirmar el anticipo · 409 si ya está `EN_PROGRESO` o más allá |
| POST | `/:id/milestones/1a` | client | 2 | Reporta el 50 % inicial: `ACEPTADO → ANTICIPO_REPORTADO` |
| POST | `/:id/milestones/1b` | freelancer | 2 | Confirma el anticipo: `ANTICIPO_REPORTADO → EN_PROGRESO` |
| POST | `/:id/deliverable` | freelancer | 2 | `{ url, note? }`: `EN_PROGRESO → ENTREGADO` |
| GET | `/:id/deliverables` | participantes, admin | 2 | Lista de entregables del acuerdo |
| POST | `/:id/milestones/3a` | client | 2 | Conformidad y reporte del 50 % final: `ENTREGADO → SALDO_REPORTADO` |
| POST | `/:id/milestones/3b` | freelancer | 2 | Confirma el saldo y cierra: `SALDO_REPORTADO → CERRADO` |
| POST | `/:id/rating` | client, freelancer | 3 | `{ score: 1-5, comment? }` · 409 si no está `CERRADO` o ya calificó |
| POST | `/:id/disputes` | client, freelancer | 3 | `{ reason }`: pasa a `EN_DISPUTA` · solo desde `EN_PROGRESO`, `ENTREGADO` o `SALDO_REPORTADO` |

Todos los endpoints de hito aceptan un body opcional `{ note? }` que queda en `history`.

### Disputas (`/api/disputes`)

| Método | Ruta | Roles | Sprint | Notas |
|---|---|---|:-:|---|
| GET | `/` | admin | 3 | `?status=open` |
| GET | `/:id` | admin | 3 | Incluye los datos reales de las partes (excepción de privacidad) |
| POST | `/:id/resolve` | admin | 3 | `{ outcome: 'CERRADO' \| 'CANCELADO', text }` |

### Dashboard

| Método | Ruta | Roles | Sprint | Notas |
|---|---|---|:-:|---|
| GET | `/api/dashboard` | admin, freelancer | 4 | Admin: indicadores del sistema. Freelancer: solo los suyos. Calculados con aggregation |

## Transiciones del acuerdo

Quién puede mover el acuerdo, y desde qué estado. Cualquier otro intento responde `409`.

| Acción | Quién | Desde | Hacia | Hito |
|---|---|---|---|:-:|
| Crear solicitud | client | — | `PENDIENTE` | — |
| `accept` | freelancer | `PENDIENTE` | `ACEPTADO` | — |
| `reject` | freelancer | `PENDIENTE` | `RECHAZADO` | — |
| `milestones/1a` | client | `ACEPTADO` | `ANTICIPO_REPORTADO` | 1A |
| `milestones/1b` | freelancer | `ANTICIPO_REPORTADO` | `EN_PROGRESO` | 1B |
| `deliverable` | freelancer | `EN_PROGRESO` | `ENTREGADO` | 2 |
| `milestones/3a` | client | `ENTREGADO` | `SALDO_REPORTADO` | 3A |
| `milestones/3b` | freelancer | `SALDO_REPORTADO` | `CERRADO` | 3B |
| `cancel` | client, freelancer | `PENDIENTE`, `ACEPTADO`, `ANTICIPO_REPORTADO` | `CANCELADO` | — |
| `disputes` | client, freelancer | `EN_PROGRESO`, `ENTREGADO`, `SALDO_REPORTADO` | `EN_DISPUTA` | — |
| `resolve` | admin | `EN_DISPUTA` | `CERRADO` o `CANCELADO` | — |

## Ejemplos

### Login

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "admin@ejemplo.dev", "password": "Admin1234" }
```

```json
{
  "token": "eyJhbGciOi...",
  "user": { "id": "671f...", "name": "Admin Demo", "roles": ["admin"] }
}
```

### Perfil público de un Freelancer

```http
GET /api/freelancers/nova_dev
Authorization: Bearer eyJhbGciOi...
X-Active-Role: client
```

```json
{
  "id": "6720...",
  "alias": "nova_dev",
  "bio": "Backend y bases de datos",
  "skills": ["node", "mongodb"],
  "stats": { "ratingAvg": 4.8, "ratingCount": 12, "completedCount": 12 }
}
```

> No aparece `name`, `email` ni `user`.

### Crear una solicitud

```http
POST /api/agreements
Authorization: Bearer eyJhbGciOi...
X-Active-Role: client
Content-Type: application/json

{
  "freelancer": "nova_dev",
  "title": "API de inventario",
  "description": "CRUD con autenticación y pruebas básicas",
  "amount": 300000,
  "dueDate": "2027-01-20"
}
```

```json
{
  "id": "6721...",
  "status": "PENDIENTE",
  "title": "API de inventario",
  "amount": 300000,
  "freelancer": { "alias": "nova_dev" },
  "history": [{ "from": null, "to": "PENDIENTE", "at": "2026-12-14T15:02:11Z" }]
}
```

### Transición no permitida

```http
POST /api/agreements/6721.../deliverable
X-Active-Role: freelancer
```

```json
{ "message": "Transición no permitida: el acuerdo está en PENDIENTE" }
```

> Archivo para probar en VS Code (extensión REST Client): `app/api/requests.http`.

## Pendientes por decidir

- **Cliente que no confirma el hito 3A:** falta un endpoint o plazo para escalar. Una opción es permitir que el Freelancer abra una disputa desde `ENTREGADO` pasado cierto tiempo.
- **Calificación al cliente:** el endpoint existe, pero no hay vista pública de calificaciones del cliente.
- **Catálogo sin sesión:** hoy exige login. Si quieres que cualquiera lo vea, `GET /api/freelancers` y `/:alias` pasarían a 🌐 públicas.