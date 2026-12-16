# 07 · Cómo trabajamos: Scrum liviano

Scrum adaptado a un equipo de **dos personas**. Se conserva lo que ayuda a entregar (sprints cortos, tablero, definición de terminado, revisión de PRs) y se recorta lo que solo tiene sentido en equipos grandes.

## Calendario

El proyecto se organiza en **6 semanas**, cada una un sprint. Las fechas y el contenido de clase se ajustan al calendario real del curso.

```mermaid
flowchart LR
    S0["Sprint 0<br/>Setup"] --> S1["Sprint 1<br/>Identidad"] --> S2["Sprint 2<br/>Acuerdos y hitos"] --> S3["Sprint 3<br/>Reputación y disputas"] --> S4["Sprint 4<br/>Producción"] --> S5["Demo y<br/>defensa"]
```

| Sprint | Objetivo | Entregable mínimo (Done) |
|:-:|---|---|
| 0 | Descubrimiento y setup | Documentación aprobada, repositorio, Docker, CI en verde, tablero y `/health` |
| 1 | Identidad | Registro, login y `/me` con roles múltiples; gestión de usuarios (admin); perfil de Freelancer con alias y catálogo público |
| 2 | Acuerdos y hitos | Solicitud del cliente, aceptar o rechazar, hitos 1A a 3B, entregable por enlace e historial de estados |
| 3 | Reputación y disputas | Calificaciones tras `CERRADO`, disputas y resolución del administrador; pruebas de la máquina de estados |
| 4 | Producción | Dashboard, métricas y logs, Docker multi-stage, Railway + Atlas y CD desde `main` |
| 5 | Demo y defensa | Demo en vivo con la URL pública y defensa técnica |

> Cada sprint entrega una **rebanada completa** (backend + frontend de esas funciones), no "todo el backend primero". Así, en cualquier momento hay algo que se puede demostrar.

## Ceremonias

| Ceremonia | Cuándo | Duración | Qué pasa |
|---|---|:-:|---|
| **Sprint planning** | Inicio del sprint | 30' | Elegir historias, dividirlas en tareas, repartir responsables y fijar el objetivo del sprint |
| **Sync semanal** | A mitad de semana | 15' | Qué avanzó, qué está bloqueado y si el objetivo sigue siendo alcanzable |
| **Sprint review** | Fin del sprint | 15' | Mostrar en vivo lo que quedó en **Done**, sin diapositivas |
| **Retrospectiva** | Después de la review | 10' | Formato *Start / Stop / Continue* y **una acción concreta** para el siguiente sprint |

**Daily asíncrona (opcional):** si el equipo trabaja en días distintos, un mensaje corto en el canal de equipo mantiene el contexto:

```
✅ Ayer: ...
🎯 Hoy: ...
🚧 Bloqueos: ...
```

## Roles

| Rol Scrum | Quién | Responsabilidad |
|---|---|---|
| **Scrum Master** | Rota cada sprint entre los dos | Convoca las ceremonias, actualiza el tablero y escala bloqueos |
| **Development Team** | 2 estudiantes | Construyen, revisan PRs y se autoorganizan |

**Cómo repartir el trabajo:** por **historias completas** (de la ruta al componente), no por "yo hago el back y tú el front". Evita que uno quede bloqueado esperando al otro.

## Tablero (GitHub Projects)

| Columna | Entra cuando... |
|---|---|
| **Backlog** | La historia existe |
| **Ready** | Cumple la Definition of Ready |
| **In progress** | Alguien la tomó y tiene una rama creada |
| **Review** | Hay un PR abierto |
| **Done** | Cumple la Definition of Done |

**Límite WIP:** máximo **1 historia en In progress por persona**.

## Definition of Ready (DoR)

Una historia puede entrar al sprint si:
- [ ] Tiene el formato *Como / Quiero / Para*
- [ ] Tiene criterios de aceptación verificables
- [ ] Está estimada en story points
- [ ] No depende de algo que no esté hecho
- [ ] Cabe en el sprint (máximo 5 SP; si es más grande, se divide)

## Definition of Done (DoD)

Una historia está terminada si:
- [ ] Todos los criterios de aceptación se cumplen
- [ ] El código está en `develop` mediante un PR **revisado por el compañero**
- [ ] El CI está en verde (lint + `tsc` + tests)
- [ ] Tiene tests para la lógica nueva, sobre todo reglas de negocio y transiciones de estado
- [ ] No hay `console.log` de depuración ni secretos en el código
- [ ] La documentación está actualizada si cambió la API o el modelo ([`docs/06-api.md`](06-api.md), [`docs/05-modelo-datos.md`](./05-modelo-datos.md))

> **Si el compañero no revisa en 48 horas:** se puede fusionar con el CI en verde, dejando anotado en el PR que no hubo revisión. Así el trabajo no se bloquea y queda constancia.

## Estimación

- **Planning poker** con la escala Fibonacci: 1, 2, 3, 5, 8. Con dos personas basta con votar a la vez; si los números difieren, conversan hasta acordar.
- Historia de referencia: **Iniciar sesión = 3 SP**.
- Una historia de más de 5 SP se divide.
- **Velocidad esperada:** unos **8 a 14 SP por sprint** para dos personas. Es una estimación inicial; se corrige con la velocidad real de los dos primeros sprints.

## Prioridades y plan de recorte

Para asegurar que el MVP quede completo, el backlog se prioriza así. Si falta tiempo, se recorta **de abajo hacia arriba**.

| Prioridad | Qué incluye |
|---|---|
| **Imprescindible** | Autenticación con roles múltiples, perfil de Freelancer con alias, catálogo público, solicitud y flujo completo de hitos con trazabilidad, despliegue con CI/CD y `/health` |
| **Importante** | Entregable por enlace, calificación tras el cierre, cancelación controlada, dashboard del Freelancer |
| **Deseable** | Disputas y su resolución por el administrador, dashboard del administrador, métricas con Prometheus |

La regla "nunca se recorta" es el **flujo de hitos con su historial de estados**: es el corazón del producto.


## Flujo de Git

Ver `CONTRIBUTING.md` en la raíz del repositorio (por crear). En resumen:

```
main ← develop ← feature/HU-02-login
```

- Las ramas se nombran `feature/HU-XX-descripcion` o `fix/HU-XX-descripcion`.
- Commits convencionales, por ejemplo `feat(auth): login con JWT (HU-02)`.
- El PR va hacia `develop`. Al final de cada sprint se hace merge de `develop` a `main` con un tag `sprint-N`.

## Retrospectiva: Start / Stop / Continue

| 🟢 Empezar a hacer | 🔴 Dejar de hacer | 🔵 Seguir haciendo |
|---|---|---|
| | | |

Se elige **una acción concreta** para el siguiente sprint y se anota en el issue del sprint.
