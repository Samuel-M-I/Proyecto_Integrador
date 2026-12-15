# ADR-0001 · MongoDB como base de datos

- **Estado:** Aceptada
- **Fecha:** Sprint 0

## Contexto

Necesitamos guardar usuarios, perfiles de Freelancer, acuerdos con su historial de etapas, entregables, calificaciones y disputas. El programa del curso usa el stack MEAN. Un acuerdo evoluciona por varios estados y cada cambio debe quedar registrado.

## Decisión

Usamos **MongoDB 7** con **Mongoose** como ODM.

- Colecciones separadas con **referencias** (`ObjectId`) para las entidades que se consultan solas: `users`, `freelancerprofiles`, `agreements`, `deliverables`, `ratings` y `disputes`.
- El **historial de transiciones** (`history`) va **embebido** en el acuerdo: es pequeño y acotado (unas diez entradas como máximo) y siempre se lee junto con él.
- Los entregables, las calificaciones y las disputas van en **colecciones propias** porque se consultan por separado (la cola de disputas del administrador, las calificaciones de un perfil).

## Consecuencias

- ✅ Encaja con el stack del curso y con JSON de punta a punta.
- ✅ Cambiar el estado y registrar la transición en `history` es una sola escritura sobre un documento, así que es atómica.
- ⚠️ No hay transacciones entre colecciones por defecto. Por eso el rating de un perfil se **recalcula con una agregación** en vez de incrementarse: si algo falla a medias, el siguiente recálculo lo corrige. Si algún día se necesitan transacciones reales, se usa `session.withTransaction()` con un replica set (Atlas lo ofrece; en los tests exige configurar `mongodb-memory-server` como replica set).
- ⚠️ La integridad referencial la valida el código (el servicio comprueba que el Freelancer exista antes de crear el acuerdo).

## Alternativas consideradas

- **PostgreSQL**: relaciones fuertes y transacciones, pero se sale del stack MEAN que trabaja el curso.
