# ADR-0004 · TypeScript en el backend

- **Estado:** Aceptada
- **Fecha:** Sprint 0

## Contexto

El frontend en Angular ya usa TypeScript. En el backend, las partes más delicadas son la **máquina de estados del acuerdo**, los **roles** y los **DTO de privacidad**, donde un error de tipo se traduce en un salto de estado permitido por descuido o en datos reales filtrados. El equipo tiene experiencia previa en C, Python y JavaScript, y solo un recuerdo parcial de TypeScript.

## Decisión

Usamos **TypeScript con `strict: true`** en todo el backend.

- Desarrollo con `tsx watch`, sin paso de compilación manual; el build de producción usa `tsc`.
- Los tipos de entrada salen de **zod** con `z.infer`, sin duplicar interfaces a mano.
- `Role` y `AgreementState` son uniones de literales, de modo que el compilador avisa si falta un caso.
- El CI ejecuta `tsc --noEmit` además de lint y tests.

## Consecuencias

- ✅ El compilador protege las transiciones de estado, los roles y las respuestas públicas.
- ✅ Mismo lenguaje de punta a punta, lo que facilita compartir tipos mentales entre frontend y backend.
- ⚠️ Costo inicial de configuración (tsconfig, `ts-jest`, tipado de `req.user`) y repaso del lenguaje.
- ⚠️ Mongoose a veces complica los tipos. Si un tipo se vuelve absurdo, se simplifica con una interfaz sencilla en vez de pelear con el compilador.
- ⚠️ Si `strict` frena más de lo que ayuda en las primeras semanas, se puede relajar sin cambiar la arquitectura.

## Alternativas consideradas

- **JavaScript puro**: cero fricción, pero las reglas de estados y roles dependerían solo de disciplina y pruebas.
- **JavaScript con JSDoc y `@ts-check`**: avisos de tipos sin compilar, pero con una sintaxis más verbosa y menos conocida.
- **Solo los módulos críticos en TypeScript**: deja un proyecto mezclado y los límites entre ambos mundos generan errores.
