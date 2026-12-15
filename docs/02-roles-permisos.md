# 02 · Roles y permisos

{Nombre de la página web} usa **control de acceso basado en roles con múltiples roles (RBAC multi-rol)**. Cada usuario puede tener más de un rol; para saber cuál está usando, el frontend tiene un **switch de modo** y envía el modo activo en cada petición.

| Rol | Código en el sistema | Cómo se crea |
|---|---|---|
| **Administrador** | `admin` | Con el script *seed* |
| **Freelancer** | `freelancer` | Lo elige el usuario al registrarse |
| **Cliente** | `client` | Lo elige el usuario al registrarse |

> Los códigos van siempre en minúscula. El rol Tutor queda para el Roadmap (ver [`01-vision.md`](./01-vision.md)).

## Matriz de permisos

> Leyenda: ✅ permitido · 👁️ solo lectura · 🔒 solo sus propios datos · ❌ no permitido

| Recurso / acción | Administrador | Freelancer | Cliente |
|---|:-:|:-:|:-:|
| **Usuarios y roles:** crear, editar, asignar roles o desactivar cuentas | ✅ | ❌ | ❌ |
| **Usuarios:** ver datos reales internos (nombre y correo) | ✅ | 🔒 | 🔒 |
| **Perfil de Freelancer:** crear o editar alias, bio y skills | ✅ | 🔒 | ❌ |
| **Perfil de Freelancer:** ver catálogo público (solo alias, habilidades e historial) | ✅ | ✅ | ✅ |
| **Solicitudes:** crear solicitud de trabajo con monto propuesto | ❌ | ❌ | ✅ |
| **Solicitudes:** aceptar o rechazar solicitud entrante | ❌ | 🔒 | ❌ |
| **Solicitudes:** ver detalle, estado y trazabilidad del acuerdo | ✅ | 🔒 | 🔒 |
| **Hito 1A (50 % inicial):** reportar envío del anticipo | 👁️ | ❌ | 🔒 |
| **Hito 1B (50 % inicial):** confirmar recepción del anticipo | 👁️ | 🔒 | ❌ |
| **Hito 2 (ejecución):** cargar el entregable (enlace) | 👁️ | 🔒 | ❌ |
| **Hito 3A (50 % final):** dar conformidad y reportar el envío del saldo | 👁️ | ❌ | 🔒 |
| **Hito 3B (cierre):** confirmar recepción del saldo y cerrar el acuerdo | 👁️ | 🔒 | ❌ |
| **Reputación:** calificar tras un acuerdo `CERRADO` | 👁️ | 🔒 (califica al cliente) | 🔒 (califica al Freelancer) |
| **Incidencias:** abrir disputa sobre una solicitud | ❌ | 🔒 | 🔒 |
| **Incidencias:** revisar y resolver disputas | ✅ | ❌ | ❌ |
| **Dashboard de métricas:** ver indicadores | ✅ (del sistema) | 🔒 (propios) | ❌ |

## Reglas de negocio clave

### Identidad, roles y privacidad

1. **Desactivación en lugar de borrado:** los usuarios no se eliminan de la base de datos; se desactivan para preservar el historial de acuerdos, entregas y auditoría.
2. **Bloqueo de acceso a cuentas inactivas:** un usuario desactivado no puede iniciar sesión ni ejecutar acciones a través de la API.
3. **Prohibición de auto-operación y auto-calificación:** un usuario no puede crear solicitudes para sí mismo, aceptar o realizar trabajos propios, ni calificarse a sí mismo, aunque tenga los roles Cliente y Freelancer en la misma cuenta.
4. **Aislamiento de identidad del Freelancer:** cuando un usuario opera como Freelancer, el sistema nunca expone su nombre real, correo ni datos personales a clientes ni en vistas públicas; su identidad visible es únicamente su alias.
5. **Separación entre modos:** si una cuenta tiene los roles Cliente y Freelancer, su alias nunca se muestra en lo que hace como cliente, ni sus datos de cliente en lo que hace como Freelancer.
6. **Alias único y protegido tras historial:** el alias del Freelancer debe ser único (sin distinguir mayúsculas) y no puede modificarse una vez tenga acuerdos cerrados, para que no se borre su historial ni su reputación.
7. **Excepción para administración:** el Administrador puede ver los datos reales de las partes solo para revisar y resolver incidencias.

### Ciclo de vida del acuerdo y pagos por etapas

1. **Secuencia estricta de estados:** un acuerdo avanza en orden, sin saltos:
    - `PENDIENTE` → `ACEPTADO` (el Freelancer acepta la solicitud).
    - `ANTICIPO_REPORTADO` (el cliente reporta el 50 % inicial) → `EN_PROGRESO` (el Freelancer confirma su recepción).
    - `ENTREGADO` (el Freelancer carga el entregable).
    - `SALDO_REPORTADO` (el cliente da conformidad y reporta el 50 % final) → `CERRADO` (el Freelancer confirma su recepción).
    - Salidas alternativas: `RECHAZADO`, `CANCELADO` y `EN_DISPUTA`.
2. **Congelamiento de condiciones tras el anticipo:** una vez confirmado el anticipo, el alcance acordado y el monto pactado no pueden alterarse unilateralmente.
3. **Cancelación controlada:** la cancelación sin fricción solo aplica antes de confirmar el anticipo; si el acuerdo ya está `EN_PROGRESO` o `ENTREGADO`, el cambio requiere escalar a una incidencia.
4. **Sin custodia de fondos:** la plataforma solo registra quién reportó y quién confirmó cada pago; no mueve dinero.

### Reputación y administración

1. **Calificación única y posterior al cierre:** cada parte emite una sola calificación por acuerdo, únicamente cuando el estado es `CERRADO`, y su valor no puede alterarse después de enviarse.
2. **Métricas derivadas del historial real:** el rating y el conteo de trabajos completados se calculan a partir de registros cerrados, no se editan manualmente.
3. **Pausa por incidencia:** si se abre una incidencia sobre un acuerdo, su avance normal queda pausado (`EN_DISPUTA`) hasta que el Administrador registre una resolución.

## Pendientes por decidir

- **Cliente que no confirma la conformidad (hito 3A):** hoy el Freelancer queda bloqueado. Falta un plazo o un camino de escalamiento a disputa.
- **Revisión del entregable:** no existe un estado de "correcciones solicitadas"; el cliente solo da conformidad o abre una disputa.
- **Visibilidad de la calificación al cliente:** se guarda, pero no se define si se muestra y a quién.