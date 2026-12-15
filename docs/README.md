# 📚 Documentación de {Nombre de la página web}

| # | Documento | Qué responde |
|---|---|---|
| 01 | [Visión](./01-vision.md) | ¿Qué problema resolvemos y para quién? ¿Qué entra y qué no? |
| 02 | [Roles y permisos](./02-roles-permisos.md) | ¿Quién puede hacer qué? |
| 03 | [Historias de usuario](./03-historias-usuario.md) | ¿Qué vamos a construir, en qué orden y cómo sabemos que está listo? |
| 04 | [Arquitectura](./04-arquitectura.md) | ¿Cómo está organizado el sistema y por qué? |
| 05 | [Modelo de datos](./05-modelo-datos.md) | ¿Qué guardamos y cómo se relaciona? |
| 06 | [API](./06-api.md) | ¿Qué endpoints existen y qué responden? |
| 07 | [Scrum](./07-scrum.md) | ¿Cómo trabajamos como equipo? |
| 08 | [Rúbrica](./08-rubrica.md) | ¿Cómo se evalúa? |
| ADR | [Decisiones de arquitectura](./adr/) | ¿Por qué elegimos lo que elegimos? |

> El backlog en formato máquina está en [`backlog.json`](./backlog.json); `03-historias-usuario.md` se genera a partir de él.

## Decisiones de arquitectura (ADR)

| ADR | Decisión |
|---|---|
| [0001](./adr/0001-mongodb.md) | MongoDB como base de datos |
| [0002](./adr/0002-jwt-roles-multiples.md) | Autenticación con JWT y rol activo por petición |
| [0003](./adr/0003-monorepo.md) | Monorepo |
| [0004](./adr/0004-typescript-backend.md) | TypeScript en el backend |
| [0005](./adr/0005-sin-pasarela-de-pagos.md) | Pagos reportados y confirmados, sin pasarela |
| [0006](./adr/0006-tutor-fuera-del-mvp.md) | El rol Tutor queda fuera del MVP |
| [0007](./adr/0007-identidad-y-perfiles.md) | Cuenta única multi-rol y perfiles con identidad protegida |

## Orden de lectura sugerido

1. **Visión** y **roles y permisos**, para entender el producto y sus reglas.
2. **Modelo de datos** y **arquitectura**, para entender cómo se construye.
3. **API** y **historias de usuario**, para saber qué se implementa y en qué orden.
4. **Scrum** y **rúbrica**, para saber cómo se trabaja y se evalúa.

> Los diagramas están escritos en **Mermaid**: GitHub los muestra automáticamente y en VS Code se ven con la extensión *Markdown Preview Mermaid Support*.
