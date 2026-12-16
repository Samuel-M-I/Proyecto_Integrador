# 05 · Modelo de datos

## Diagrama

```mermaid
erDiagram
    USER ||--o| FREELANCER_PROFILE : "tiene (rol freelancer)"
    USER ||--o{ AGREEMENT : "solicita (rol client)"
    USER ||--o{ AGREEMENT : "realiza (rol freelancer)"
    AGREEMENT ||--o{ DELIVERABLE : "se cumple con"
    AGREEMENT ||--o{ RATING : "recibe (max 2)"
    USER ||--o{ RATING : emite
    AGREEMENT ||--o{ DISPUTE : "puede tener"
    USER ||--o{ DISPUTE : abre

    USER {
        ObjectId _id
        string name "dato real, nunca público"
        string email UK "dato real, nunca público"
        string password "hash bcrypt, select:false"
        array roles "admin|freelancer|client"
        string phone
        boolean active
    }
    FREELANCER_PROFILE {
        ObjectId _id "id público del perfil"
        ObjectId user FK, UK
        string alias UK "identidad pública"
        string bio
        array skills
        object stats "ratingAvg, ratingCount, completedCount"
    }
    AGREEMENT {
        ObjectId _id
        ObjectId client FK
        ObjectId freelancer FK
        string title
        string description "alcance acordado"
        number amount "COP, entero, propuesto por el cliente"
        date dueDate "opcional"
        string status "ver estados"
        array history "embebido: from, to, by, at, note"
    }
    DELIVERABLE {
        ObjectId _id
        ObjectId agreement FK
        ObjectId submittedBy FK
        string url "enlace externo"
        string note
    }
    RATING {
        ObjectId _id
        ObjectId agreement FK
        ObjectId rater FK
        ObjectId ratee FK
        number score "1 a 5"
        string comment
    }
    DISPUTE {
        ObjectId _id
        ObjectId agreement FK
        ObjectId openedBy FK
        string reason
        string status "open|resolved"
        string previousStatus "estado donde se pausó"
        object resolution "outcome, text, resolvedBy, resolvedAt"
    }
```

> Todas las colecciones usan `timestamps: true`, así que tienen `createdAt` y `updatedAt`. Los nombres en MongoDB quedan pluralizados por Mongoose (`users`, `freelancerprofiles`, `agreements`, `deliverables`, `ratings`, `disputes`).


## Decisiones de modelado

| Pregunta | Decisión | Razón |
|---|---|---|
| ¿Un usuario por rol o uno solo con varios roles? | **Un solo `User` con arreglo `roles`** | Es el RBAC multi-rol: una cuenta puede ser cliente y también Freelancer, y el frontend cambia de modo |
| ¿Dónde viven los datos reales (nombre, correo)? | **Solo en `users`** | El perfil público nunca los contiene; el aislamiento de identidad es estructural |
| ¿Qué id se expone en el catálogo? | **El `_id` del perfil o el alias, nunca el `user`** | Evita enlazar el perfil público con la cuenta real |
| ¿Perfil dentro de `User`? | **No.** Colección `freelancerprofiles` | Se lista y consulta por separado en el catálogo y tiene sus propias reglas (alias único) |
| ¿Solicitud y acuerdo son colecciones distintas? | **No.** Una sola `agreements`; la solicitud es el estado `PENDIENTE` | El historial es continuo y la trazabilidad no se rompe al aceptar |
| ¿Quién define el precio? | **El cliente propone el `amount` en la solicitud** | El Freelancer lo acepta o lo rechaza; al aceptar queda congelado |
| ¿Cómo se registran los hitos? | **Arreglo `history` embebido** en el acuerdo (cada transición guarda `from`, `to`, `by`, `at`, `note`) | Da la trazabilidad sin ambigüedades que pide el MVP y se lee siempre con el acuerdo |
| ¿Cómo se maneja el 50 % + 50 %? | **No se guardan pagos**, solo eventos de hito. El service calcula `deposit = ceil(amount / 2)` y `balance = amount - deposit` | La pasarela y la custodia están fuera del alcance: la plataforma solo registra quién reportó y quién confirmó |
| ¿Cómo se entrega el trabajo? | **`Deliverable` con un enlace externo obligatorio** (Drive, GitHub, etc.) | No hay subida de archivos en el MVP |
| ¿Entregables dentro del acuerdo? | **No.** Colección propia | Permite más de un envío si luego se agregan correcciones, sin cambiar el modelo |
| ¿Cómo se calcula el rating? | **Cache en `stats` del perfil, recalculado con una agregación** sobre `ratings` y acuerdos `CERRADO` | La regla exige que sea derivado y no editable; recalcular (en vez de incrementar) evita que se descuadre |
| ¿Puede editarse una calificación? | **No.** Campos `immutable: true` y sin endpoint de edición | Una sola calificación por parte y por acuerdo |
| ¿Cómo se pausa por disputa? | **`Dispute.previousStatus`** guarda dónde estaba el acuerdo | Permite reanudar o cerrar según la resolución sin perder el punto de partida |
| ¿Borrar usuarios? | **Desactivar** (`active: false`) | Los acuerdos, entregables y calificaciones guardan referencias a ellos |
| ¿Quién es el `client` de un acuerdo? | **Se toma de `req.user`**, nunca del body | Evita crear acuerdos en nombre de otro; el service rechaza `client === freelancer` (auto-operación) |
| ¿Y el rol Tutor? | **Queda fuera del MVP** | Al incorporarlo se sumarían `tutorprofiles` (tarifa y horario semanal) y un campo `kind` en `agreements`; el resto no cambia |

### Estados y hitos

| Estado | Cómo se llega | Hito |
|---|---|---|
| `PENDIENTE` | El cliente crea la solicitud | — |
| `ACEPTADO` | El Freelancer acepta | — |
| `ANTICIPO_REPORTADO` | El cliente reporta el 50 % inicial | 1A |
| `EN_PROGRESO` | El Freelancer confirma la recepción | 1B |
| `ENTREGADO` | El Freelancer carga el entregable | 2 |
| `SALDO_REPORTADO` | El cliente da conformidad y reporta el 50 % final | 3A |
| `CERRADO` | El Freelancer confirma la recepción del saldo | 3B |
| `RECHAZADO` | El Freelancer rechaza la solicitud | — |
| `CANCELADO` | Cancelación antes de confirmar el anticipo, o resolución de disputa | — |
| `EN_DISPUTA` | Se abre una incidencia (pausa el avance) | — |

## Índices

| Colección | Índice | Para qué |
|---|---|---|
| users | `{ email: 1 }` único | Login y evitar correos duplicados |
| users | `{ roles: 1, active: 1 }` | Listar cuentas por rol (admin) |
| freelancerprofiles | `{ user: 1 }` único | Un perfil de Freelancer por usuario |
| freelancerprofiles | `{ alias: 1 }` único, con collation `es` (strength 2) | Alias único sin distinguir mayúsculas |
| freelancerprofiles | `{ skills: 1 }` | Filtrar el catálogo por habilidad |
| freelancerprofiles | `{ 'stats.ratingAvg': -1 }` | Ordenar el catálogo por calificación |
| agreements | `{ client: 1, status: 1 }` | Panel del cliente |
| agreements | `{ freelancer: 1, status: 1 }` | Panel del Freelancer |
| deliverables | `{ agreement: 1, createdAt: -1 }` | Entregables de un acuerdo |
| ratings | `{ agreement: 1, rater: 1 }` único | Una sola calificación por parte y por acuerdo |
| ratings | `{ ratee: 1 }` | Recalcular el rating de un perfil |
| disputes | `{ status: 1, createdAt: 1 }` | Cola de disputas abiertas del administrador |
| disputes | `{ agreement: 1 }` | Disputas de un acuerdo |

## Reglas que el modelo no puede garantizar solo

Estas viven en el service (ver [`04-arquitectura.md`](./04-arquitectura.md)), pero el modelo las hace posibles:

- **Alias protegido:** solo se puede cambiar si `stats.completedCount === 0`.
- **Condiciones congeladas:** una vez confirmado el anticipo (`EN_PROGRESO`), `amount` y `description` no se modifican.
- **Calificación solo en `CERRADO`:** el service verifica el estado antes de crear el `Rating`.
- **Auto-calificación:** `rater` debe ser distinto de `ratee` y ambos deben ser parte del acuerdo.
- **Privacidad:** los DTO nunca incluyen `name` ni `email` en vistas públicas ni para el cliente, y el DTO del cliente resuelve el alias del Freelancer a partir de su perfil. El administrador es la excepción, para revisar disputas.

## Pendientes por decidir

- **Cliente que no confirma el hito 3A:** no hay plazo ni escalamiento automático. Una opción simple es que el Freelancer pueda abrir una disputa pasado cierto tiempo.
- **Calificación al cliente:** se guarda en `ratings`, pero no hay perfil público de cliente. Queda por definir si se muestra (por ejemplo, solo al Freelancer) o solo se almacena.
- **Reanudar tras una disputa:** hoy la resolución cierra o cancela el acuerdo. `previousStatus` deja la puerta abierta para reanudarlo más adelante.

## Datos de ejemplo (seed)

El script `npm run seed` crea:

- 1 administrador (`admin@{dominio}.dev`; la contraseña sale de una variable de entorno, no del código)
- 2 Freelancers con alias, habilidades e historial
- 3 clientes
- 1 usuario con **los roles client y freelancer a la vez**, para probar el switch de modo y la regla de auto-operación
- Acuerdos en cada estado (`PENDIENTE` hasta `CERRADO`), con montos de ejemplo
- Entregables con enlaces de ejemplo, calificaciones en los acuerdos cerrados y 1 disputa abierta