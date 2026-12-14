# 04 · Modelo de datos

## Diagrama

```mermaid
erDiagram
    USER ||--o| TUTOR_PROFILE : "tiene (rol tutor)"
    USER ||--o| FREELANCER_PROFILE : "tiene (rol freelancer)"
    USER ||--o{ AGREEMENT : "solicita (rol client)"
    USER ||--o{ AGREEMENT : "presta (tutor o freelancer)"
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
        array roles "admin|tutor|freelancer|client"
        string phone
        boolean active
    }
    TUTOR_PROFILE {
        ObjectId _id "id público del perfil"
        ObjectId user FK, UK
        string bio
        array skills
        number hourlyRate "tarifa por hora en COP"
        array availability "embebido: dayOfWeek, startTime, endTime"
        object stats "ratingAvg, ratingCount, completedCount"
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
        string kind "tutoring|work"
        ObjectId client FK
        ObjectId provider FK
        string providerRole "tutor|freelancer"
        string title
        string description "alcance acordado"
        number amount "COP, entero, congelado al aceptar"
        string status "ver máquina de estados"
        date startsAt "solo tutoring"
        date endsAt "solo tutoring"
        date dueDate "solo work, opcional"
        boolean slotReserved "bloquea el horario del tutor"
        array history "embebido: from, to, by, at, note"
    }
    DELIVERABLE {
        ObjectId _id
        ObjectId agreement FK
        ObjectId submittedBy FK
        string url "enlace externo, opcional en asesorías"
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

> Todas las colecciones usan `timestamps: true`, así que tienen `createdAt` y `updatedAt`. Los nombres en MongoDB quedan pluralizados por Mongoose (`users`, `tutorprofiles`, `freelancerprofiles`, `agreements`, `deliverables`, `ratings`, `disputes`).

## Decisiones de modelado

| Pregunta | Decisión | Razón |
|---|---|---|
| ¿Un usuario por rol o uno solo con varios roles? | **Un solo `User` con arreglo `roles`** | Es el RBAC multi-rol: una cuenta puede ser cliente y también tutor o freelancer, y el frontend cambia de modo |
| ¿Dónde viven los datos reales (nombre, correo)? | **Solo en `users`** | Los perfiles públicos nunca los contienen; el aislamiento de identidad es estructural |
| ¿Qué id se expone en el catálogo? | **El `_id` del perfil (o el alias), nunca el `user`** | Si se expusiera el id de usuario, se podrían correlacionar los perfiles de tutor y freelancer de una misma persona |
| ¿Perfiles dentro de `User`? | **No.** Colecciones `tutorprofiles` y `freelancerprofiles` | Se consultan y listan por separado en el catálogo, y cada uno tiene sus propias reglas (alias único solo en freelancer) |
| ¿Disponibilidad del tutor? | **Embebida en `TutorProfile`**, como horario semanal recurrente | Tiene un tamaño acotado (pocos bloques por semana) y se lee siempre junto con el perfil |
| ¿Solicitud y acuerdo son colecciones distintas? | **No.** Una sola `agreements`; la solicitud es el estado `PENDIENTE` | Así el historial es continuo y la trazabilidad no se rompe al aceptar |
| ¿Asesorías y trabajos en colecciones separadas? | **No.** Un campo `kind` (`tutoring` / `work`) | Comparten estados, hitos y reglas; solo cambian algunos campos (`startsAt`/`endsAt` vs `dueDate`) |
| ¿Quién define el precio? | **Asesoría:** se calcula con la `hourlyRate` del tutor y la duración. **Trabajo:** lo propone el cliente en la solicitud | Se guarda como `amount` en el acuerdo: es una copia congelada, así que cambiar la tarifa después no afecta acuerdos existentes |
| ¿Cómo se registran los hitos? | **Arreglo `history` embebido** en el acuerdo (cada transición guarda `from`, `to`, `by`, `at`, `note`) | Da la trazabilidad sin ambigüedades que pide el MVP y siempre se lee con el acuerdo |
| ¿Cómo se maneja el 50 % + 50 %? | **No se guardan pagos**, solo eventos de hito. El service calcula `deposit = ceil(amount / 2)` y `balance = amount - deposit` | La pasarela y custodia están fuera del alcance: la plataforma solo registra quién reportó y quién confirmó |
| ¿Cómo se entrega el trabajo? | **`Deliverable` con un enlace externo** (Drive, GitHub, etc.) | No hay subida de archivos en el MVP. En una asesoría el `url` es opcional: basta la nota de "asesoría dada" |
| ¿Entregables dentro del acuerdo? | **No.** Colección propia | Permite más de un envío si luego se agregan correcciones, sin cambiar el modelo |
| ¿Cómo se calcula el rating? | **Cache en `stats` del perfil, recalculado con una agregación** sobre `ratings` y acuerdos `CERRADO` | La regla exige que sea derivado y no editable; recalcular (en vez de incrementar) evita que se descuadre |
| ¿Puede editarse una calificación? | **No.** Campos `immutable: true` y sin endpoint de edición | Una sola calificación por parte y por acuerdo |
| ¿Cómo se pausa por disputa? | **`Dispute.previousStatus`** guarda dónde estaba el acuerdo | Permite reanudar o cerrar según la resolución sin perder el punto de partida |
| ¿Borrar usuarios? | **Desactivar** (`active: false`) | Los acuerdos, entregables y calificaciones guardan referencias a ellos |
| ¿Quién es el `client` o `provider` de un acuerdo? | **Se toma de `req.user` y del perfil elegido**, nunca del body | Evita crear acuerdos en nombre de otro; y el service rechaza `client === provider` (auto-operación) |
| ¿Zona horaria? | **`America/Bogota`** para las horas del horario semanal (`"16:00"`); las fechas concretas van en UTC | Colombia no tiene horario de verano, pero el frontend debe convertir bien |

### Disponibilidad semanal

Cada bloque es `{ dayOfWeek: 0-6, startTime: "HH:mm", endTime: "HH:mm" }`. Reglas que valida el service:

- `endTime` debe ser posterior a `startTime`.
- Los bloques del mismo día no se solapan.
- Al solicitar una asesoría, `startsAt` y `endsAt` deben caer dentro de un bloque del día correspondiente.

### Estados y hitos

| Estado | Cómo se llega | Hito |
|---|---|---|
| `PENDIENTE` | El cliente crea la solicitud | — |
| `ACEPTADO` | El proveedor acepta (en asesorías, `slotReserved = true`) | — |
| `ANTICIPO_REPORTADO` | El cliente reporta el 50 % inicial | 1A |
| `EN_PROGRESO` | El proveedor confirma la recepción | 1B |
| `ENTREGADO` | El proveedor carga el entregable o marca la asesoría dada | 2 |
| `SALDO_REPORTADO` | El cliente da conformidad y reporta el 50 % final | 3A |
| `CERRADO` | El proveedor confirma la recepción del saldo | 3B |
| `RECHAZADO` | El proveedor rechaza la solicitud | — |
| `CANCELADO` | Cancelación antes de confirmar el anticipo, o resolución de disputa | — |
| `EN_DISPUTA` | Se abre una incidencia (pausa el avance) | — |

## Índices

| Colección | Índice | Para qué |
|---|---|---|
| users | `{ email: 1 }` único | Login y evitar correos duplicados |
| users | `{ roles: 1, active: 1 }` | Listar cuentas por rol (admin) |
| tutorprofiles | `{ user: 1 }` único | Un perfil de tutor por usuario |
| tutorprofiles | `{ 'stats.ratingAvg': -1 }` | Ordenar el catálogo por calificación |
| freelancerprofiles | `{ user: 1 }` único | Un perfil de freelancer por usuario |
| freelancerprofiles | `{ alias: 1 }` único, con collation `es` (strength 2) | Alias único sin distinguir mayúsculas |
| freelancerprofiles | `{ skills: 1 }` | Filtrar el catálogo por habilidad |
| agreements | `{ client: 1, status: 1 }` | Panel del cliente |
| agreements | `{ provider: 1, status: 1 }` | Panel del tutor o freelancer |
| agreements | `{ provider: 1, startsAt: 1 }` único parcial (`slotReserved: true`) | Evita dos asesorías confirmadas en el mismo bloque, aun con peticiones simultáneas |
| deliverables | `{ agreement: 1, createdAt: -1 }` | Entregables de un acuerdo |
| ratings | `{ agreement: 1, rater: 1 }` único | Una sola calificación por parte y por acuerdo |
| ratings | `{ ratee: 1 }` | Recalcular el rating de un perfil |
| disputes | `{ status: 1, createdAt: 1 }` | Cola de disputas abiertas del administrador |
| disputes | `{ agreement: 1 }` | Disputas de un acuerdo |

> El índice único parcial cubre bloques de inicio idénticos. El chequeo de solapamiento parcial (por ejemplo, 4:00-5:00 contra 4:30-5:30) lo hace el service con una consulta de rango antes de aceptar; el índice es la red de seguridad contra condiciones de carrera.

## Reglas que el modelo no puede garantizar solo

Estas viven en el service (ver `03-arquitectura.md`), pero el modelo las hace posibles:

- **Alias protegido:** solo se puede cambiar si `stats.completedCount === 0`.
- **Condiciones congeladas:** una vez confirmado el anticipo (`EN_PROGRESO`), `amount` y `description` no se modifican.
- **Calificación solo en `CERRADO`:** el service verifica el estado antes de crear el `Rating`.
- **Auto-calificación:** `rater` debe ser distinto de `ratee` y ambos deben ser parte del acuerdo.
- **Privacidad:** los DTO nunca incluyen `user`, `name` ni `email` en vistas públicas ni para el cliente; el administrador es la excepción, para revisar disputas.

## Pendientes por decidir

- **Cliente que no confirma el hito 3A:** no hay plazo ni escalamiento automático. Una opción simple es que el proveedor pueda abrir una disputa pasado cierto tiempo.
- **Calificación al cliente:** se guarda en `ratings`, pero no hay perfil público de cliente. Queda por definir si se muestra (por ejemplo, solo al proveedor) o solo se almacena.
- **Reanudar tras una disputa:** hoy la resolución cierra o cancela el acuerdo. `previousStatus` deja la puerta abierta para reanudarlo más adelante.

## Datos de ejemplo (seed)

El script `npm run seed` crea:

- 1 administrador (`admin@{dominio}.dev`; la contraseña sale de una variable de entorno, no del código)
- 2 tutores con horario semanal y tarifa, y 2 freelancers con alias
- 1 usuario con **los roles tutor y freelancer a la vez**, para probar el switch de modo y que los perfiles no se correlacionen
- 3 clientes
- Acuerdos en cada estado (`PENDIENTE` hasta `CERRADO`), incluyendo una asesoría con horario reservado
- Entregables con enlaces de ejemplo, calificaciones en los acuerdos cerrados y 1 disputa abierta