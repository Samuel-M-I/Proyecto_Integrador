# ADR-0006 · El rol Tutor queda fuera del MVP

- **Estado:** Aceptada
- **Fecha:** Sprint 0

## Contexto

La visión original incluía dos tipos de proveedor: Tutores (asesorías con agenda) y Freelancers (tareas y proyectos). El equipo son dos personas con un plazo corto, y se decidió asegurar un producto completo antes que uno amplio e incompleto. El Tutor es lo más costoso: exige agenda con horario semanal, reservas dentro de bloques, no solapamiento, zonas horarias y condiciones de carrera.

## Decisión

El MVP incluye solo los roles **Administrador**, **Freelancer** y **Cliente**. El rol Tutor y la agenda de asesorías pasan al **Roadmap** y quedan documentados en `01-vision.md`.

## Consecuencias

- ✅ Desaparecen la agenda, el cálculo de precio por tarifa y la regla de no correlación entre perfiles de Tutor y Freelancer; el modelo, la matriz de permisos y la máquina de estados quedan más simples.
- ✅ El multi-rol sigue siendo útil: una cuenta puede ser cliente y Freelancer.
- ✅ El diseño está preparado: agregar al Tutor significa sumar `tutorprofiles`, un módulo `tutors` y un campo `kind` en `agreements`, sin tocar el flujo de hitos.
- ⚠️ Las métricas de "agendar una asesoría" y "actualizar disponibilidad en 1 o 2 clics" salen del MVP.
- ⚠️ El MVP se concentra en la parte con más riesgo ético (tareas y proyectos por encargo). Se mitiga con términos de uso y con la exclusión de trabajos de grado (ver `01-vision.md`).

## Alternativas consideradas

- **Dejar el Tutor y sacar al Freelancer**: es la opción éticamente más limpia, pero la agenda es mucho más cara de construir y el Freelancer es lo que más diferencia el producto de un chat informal.
- **Mantener ambos**: el alcance era demasiado grande para dos personas.
