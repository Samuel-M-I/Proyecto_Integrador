# 02 Roles y permisos

{Nombre de la pag} usa **control de acceso basado en roles con mutiples roles (RBAC multi-rol)**. Cada Usuario puede tener más  de un rol, para determinar cual esta usando el forntend tendra un switch de modo.

| Rol  | Código en el sistema | Cómo se crea |
|---|---|---|
| **Administrador** | `admin` | Con el script *seed*. |
| **Tutor** | `Tutor` | Lo crea el usuario al registrarse |
| **Freelancer** | `Freelancer` | Lo crea el usuario al registrarse |
| **Cliente** | `client`  | Lo crea el usuario al registrarse |

## Matriz de Permisos

>Leyenda: ✅ permitido · 👁️ solo lectura · 🔒 solo sus propios datos · ❌ no permitido

| Recurso / acción | Administrador | Tutor | Freelancer | Cliente |
|---|:-:|:-:|:-:|:-:|
|**Usuarios y Roles:** asignar, editar o suspender cuentas: crear, editar o desactivar | ✅ | ❌ | ❌ | ❌ |
|**Usuarios:** ver datos reales internos (nombre/correo) | ✅ | 🔒 | 🔒 | 🔒 |
| **Perfil de Tutor:** crear o editar perfil y disponibilidad | ✅ | 🔒 | ❌ | ❌ |
| **Perfil de Tutor:** ver catálogo y horarios disponibles| ✅ | ✅ | ✅ | ✅ |
| **Perfil de Freelancer:** crear o editar alias, bio y skills | ✅ | ❌ | 🔒 | ❌ |
| **Perfil de Freelancer:** ver catálogo público (solo alias e historial) | ✅ | ✅ | ✅ | ✅ |
| **Solicitudes:** crear solicitud de asesoría o trabajo | ❌ | ❌ | ❌ | ✅ |
| **Solicitudes** aceptar o rechazar solicitud entrante | ❌ | 🔒 (solo asesorías)| 🔒 (solo encargos) | ❌ |
| **Solicitudes** ver detalle, estado y trazabilidad del acuerdo | ✅ | 🔒 | 🔒 | 🔒 |
| **Hito 1A (Pago 50% inicial):** reportar envío del anticipo | 👁️ | ❌ | ❌ | 🔒 |
| **Hito 1B (Pago 50% inicial):** confirmar recepción del anticipo| 👁️ | 🔒 (solo asesorías) | 🔒 (solo encargos) | ❌ |
| **Hito 2 (Ejecución):** cargar entregable o marcar asesoría dada| 👁️ | 🔒 (solo asesorías) | 🔒 (solo encargos) | ❌ |
| **Hito 3A (Pago 50% final):** confirmar conformidad y envío de saldo| 👁️ | ❌ | ❌ | 🔒 |
| **Hito 3B (Cierre):** confirmar recepción del saldo y cerrar acuerdo | 👁️ | 🔒 (solo asesorías) | 🔒 (solo encargos) | ❌ |
| **Reputación (Rating):** calificar tras acuerdo `CERRADO` | 👁️ | 🔒 (califica cliente) | 🔒 (califica cliente) | 🔒 (califica proveedor) |
| **Incidencias / Reportes:** abrir disputa sobre una solicitud | ❌ | 🔒  | 🔒 | 🔒 |
| **Incidencias / Reportes:** revisar y resolver disputas | ✅ | ❌ | ❌ | ❌ |
| **Dashboard de métricas:** ver indicadores del sistema| ✅ | 🔒 | 🔒 | ❌ |

## Reglas de negocio clave

### Identidad, roles y privacidad

1. **Desactivación en lugar de borrado:** Los usuarios no se eliminan físicamente de la base de datos; se desactivan para preservar el historial de acuerdos, entregas y auditoría.
2. **Bloqueo de acceso a cuentas inactivas:** Un usuario desactivado no puede iniciar sesión ni ejecutar acciones a través de la API.
3. **Prohibición de auto-operación y auto-calificación:** Un usuario no puede crear solicitudes para sí mismo, aceptar o realizar trabajos/asesorías propias, ni calificarse a sí mismo (tampoco si posee múltiples roles en la misma cuenta).
4. **Aislamiento de identidad del Freelancer:** Cuando un usuario opera como Freelancer, el sistema nunca debe exponer su nombre real, correo o datos personales a clientes ni en vistas públicas; su identidad visible es únicamente su alias.
5. **No correlación entre roles:** Si un mismo usuario tiene asignados los roles de Tutor y Freelancer, la plataforma no debe vincular ni mostrar públicamente ambos perfiles como pertenecientes a la misma persona.
6. **Alias único y protegido tras historial:** El alias del desarrollador debe ser único y no podrá modificarse libremente una vez tenga acuerdos completados, evitando que se borre su historial o reputación.

### Ciclo de vida del acuerdo y pagos por etapas

1. **Secuencia estricta de estados:** Un acuerdo debe avanzar en orden por sus etapas sin saltos:
    - Solicitud aceptada $\rightarrow$ 50 % reportado por Cliente $\rightarrow$ 50 % confirmado por Colaborador (`EN PROGRESO`).
    - Carga de entregable o asesoría realizada (`ENTREGADO`).
    - 50 % final reportado por Cliente $\rightarrow$ 50 % final confirmado por Colaborador (`CERRADO`).
2. **Congelamiento de condiciones tras aceptación:** Una vez aceptado el acuerdo y confirmado el anticipo, el alcance acordado y el monto pactado no pueden alterarse unilateralmente.
3. **Cancelación controlada:** La cancelación sin fricción solo aplica antes de confirmar el anticipo inicial; si el acuerdo ya está EN `PROGRESO` o `ENTREGADO`, el cambio requiere escalar a una incidencia.

### Agenda, reputación y administración

1. **Sin solapamiento de asesorías:** Un Tutor no puede tener dos asesorías confirmadas en el mismo bloque horario; al confirmarse una sesión, el bloque queda reservado/no disponible para otras solicitudes.
2. **Calificación única y post-cierre:** Cada parte puede emitir una sola calificación por acuerdo únicamente cuando el estado sea CERRADO, y su valor no puede alterarse después de enviarse.
3. **Métricas derivadas del historial real:** El rating y el conteo de entregas/asesorías completadas deben calcularse a partir de registros reales cerrados, no editarse manualmente.
4. **Pausa por incidencia:** Si se abre un reporte o incidencia sobre un acuerdo, su avance normal queda pausado (`EN DISPUTA`) hasta que el Gerente / Administrador registre una resolución.