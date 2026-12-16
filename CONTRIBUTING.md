# Guía de contribución

Cómo trabajamos en el código de {Nombre de la página web}. Para el contexto del producto, empieza por [`docs/README.md`](./docs/README.md); para el proceso de equipo, ver [`docs/07-scrum.md`](./docs/07-scrum.md).

## Ciclo de trabajo de una historia

1. **Toma una historia** del tablero y muévela a *In progress*. Máximo una por persona.
2. **Crea una rama** desde `develop` con el nombre de la historia.
3. **Programa** con commits pequeños y claros.
4. **Abre un Pull Request** hacia `develop`. La historia pasa a *Review*.
5. **Espera el CI** (lint, tipos y tests). Si falla, se arregla en la misma rama.
6. **Tu compañero revisa** el PR.
7. **Se fusiona** a `develop` y la historia pasa a *Done* si cumple la Definition of Done.

```
feature/HU-02-login  →  develop  →  main
   (tu trabajo)       (integración)  (producción)
```

## Ramas

| Rama | Para qué | Reglas |
|---|---|---|
| `main` | Lo que está en producción | Protegida. Solo recibe merges de `develop` al final de cada sprint |
| `develop` | Integración del trabajo de ambos | Protegida. Solo se cambia mediante PR |
| `feature/HU-XX-descripcion` | Una historia nueva | Sale de `develop` y vuelve a `develop` |
| `fix/HU-XX-descripcion` | Corregir algo de una historia | Igual que `feature` |
| `chore/T-XX-descripcion` | Tareas técnicas (Docker, CI, setup) | Igual que `feature` |
| `docs/descripcion` | Cambios solo de documentación | Igual que `feature` |

Ejemplos: `feature/HU-09-crear-solicitud`, `fix/HU-11-salto-de-estado`, `chore/T-04-ci`.

**Nunca se hace push directo a `main` ni a `develop`.**

## Commits

Usamos **commits convencionales**: `tipo(módulo): descripción (HU-XX)`.

| Tipo | Cuándo |
|---|---|
| `feat` | Una funcionalidad nueva |
| `fix` | Corregir un error |
| `test` | Agregar o ajustar pruebas |
| `refactor` | Cambiar el código sin cambiar el comportamiento |
| `docs` | Documentación |
| `chore` | Configuración, dependencias, Docker |
| `ci` | Pipeline de GitHub Actions |

El módulo es el nombre de la carpeta o del dominio: `auth`, `users`, `freelancers`, `agreements`, `deliverables`, `ratings`, `disputes`, `web`, etc.

```
feat(auth): login con JWT (HU-03)
fix(agreements): rechazar el hito 1b fuera de ANTICIPO_REPORTADO (HU-11)
test(agreements): cubrir todas las transiciones inválidas (HU-20)
docs(api): documentar el endpoint de cancelación
```

Mensajes como `cambios`, `fix` o `asdf` no se aceptan.

## Pull Requests

- **Un PR por historia**, pequeño y fácil de revisar.
- **Título igual que el commit principal**, por ejemplo `feat(auth): login con JWT (HU-03)`.
- **Descripción** con:
  - Qué cambia y por qué.
  - La historia que cierra (`Closes #número`).
  - Cómo probarlo.
  - El checklist de abajo.
- **Va hacia `develop`**, nunca hacia `main`.
- Se fusiona con **Squash and merge** para que cada historia quede como un solo commit.

### Checklist del PR (Definition of Done)

- [ ] Se cumplen todos los criterios de aceptación de la historia
- [ ] El CI está en verde (lint + `tsc` + tests)
- [ ] Hay tests para la lógica nueva, sobre todo reglas de negocio y transiciones de estado
- [ ] No quedan `console.log` de depuración ni secretos
- [ ] Ninguna respuesta pública expone `name`, `email` ni `user` de un Freelancer
- [ ] Se actualizó `docs/05-modelo-datos.md` y `docs/06-api.md` si cambió el modelo o la API
- [ ] Si se tomó una decisión importante, hay un ADR en `docs/adr/`

### Revisión

Todo PR lo revisa **el compañero**. Si pasan **48 horas sin revisión**, se puede fusionar con el CI en verde, dejando una nota en el PR indicando que no hubo revisión. Así el trabajo no se bloquea y queda constancia.

## Fin de sprint

1. Se hace un PR de `develop` a `main`.
2. Se crea la etiqueta del sprint: `git tag sprint-N` y `git push --tags`.
3. El merge a `main` dispara el despliegue automático.

## Configuración local

Requisitos: **Node 22**, **Docker** y **Git**.

```bash
git clone <url-del-repo>
cd <repo>/app

cp .env.example .env          #Se recomienda cambiar las contraseñas con openssl rand -hex 24 por cuestiones de seguridad 
docker compose up -d          # MongoDB y mongo-express

cd api
cp .env.example .env          # completar las variables
npm ci
npm run seed                  # crea el administrador
npm run dev                   # API en http://localhost:3000

cd ../web
npm ci
npm start                     # frontend Angular
```

Comandos que debes ejecutar antes de abrir un PR (en `app/api/` y en `app/web/`):

```bash
npm run lint
npm test
npx tsc --noEmit              # solo en la API
```

> Estos comandos describen la configuración prevista en `docs/04-arquitectura.md`; se terminan de ajustar en el Sprint 0 (historias T-02 a T-04).

## Convenciones de código

- **TypeScript con `strict`** y sin `any`. Si hace falta, se tipa con zod o con una interfaz.
- **Cada módulo** sigue `rutas → controlador → servicio → modelo`.
- **Las reglas de negocio viven en el servicio**, no en las rutas ni en los controladores.
- **Las transiciones del acuerdo** solo se definen en `agreements.states.ts`.
- **Las respuestas pasan por un DTO**; nunca se devuelve un documento de Mongoose directamente.
- **Los errores de negocio** se lanzan con `AppError`; solo `errorHandler` responde errores.
- **Las variables de entorno** solo se leen desde `config/env.ts`.
- **Los códigos de rol** van en minúscula: `admin`, `freelancer`, `client`.

## Seguridad

- **Nunca subas `.env`** ni claves, tokens o contraseñas. Si se sube algo por error, se rota el secreto; borrarlo del historial no basta.
- **El frontend oculta, el backend protege:** toda regla de permisos se valida en la API.
- **La identidad real del Freelancer** (nombre, correo) no sale en vistas públicas ni hacia el cliente.

## Dudas y bloqueos

Se anotan en el canal del equipo o en el sync semanal. Un bloqueo de más de un día se escala al docente.
