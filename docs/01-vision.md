# 01 · Visión del producto

## El problema

Muchos estudiantes y perfiles técnicos encuentran en el desarrollo de tareas o proyectos una fuente de ingresos, pero operan de forma informal y desordenada. Esto genera problemas concretos:

- **Alcance limitado.** El crecimiento suele quedar restringido a grupos pequeños o al boca a boca.
- **Riesgo de exposición o conflictos.** No existe un mecanismo claro para resguardar la confidencialidad entre quien solicita el apoyo y quien lo realiza si surge algún inconveniente.
- **Incertidumbre sobre la confiabilidad.** Es difícil saber de antemano qué Freelancers cumplen bien y a tiempo.
- **Incumplimiento en los pagos.** Falta certeza de que el cliente responda económicamente por el avance y el cierre de lo acordado.
- **Incumplimiento en las entregas.** No hay claridad ni trazabilidad suficiente para asegurar que el Freelancer cumpla con lo pactado.

## La solución: Proyex

**Proyex** es una aplicación web que actúa como mediador entre Freelancers y clientes, centralizando la reputación mediante alias e historial, y el seguimiento de acuerdos por etapas.

> **Declaración de visión**
> Para **clientes que buscan apoyo en tareas o proyectos, y Freelancers que ofrecen estos servicios**, **Proyex** es una **aplicación web** que **respalda la reputación con alias e historial de entregas, y coordina el avance mediante confirmaciones por etapas**. A diferencia de gestionar todo por chats sueltos o grupos informales, **mantiene un flujo ordenado, protege la identidad pública del Freelancer y deja trazabilidad de cada hito acordado**.

## Usuarios

| Usuario | Quién es | Qué necesita |
|---|---|---|
| **Freelancer** | Realiza tareas, ejercicios o proyectos | Operar bajo un alias público para cuidar su privacidad, construir historial y rating, y tener certeza de que el acuerdo avance en orden |
| **Cliente** | Quien solicita tareas o proyectos | Encontrar perfiles confiables por su historial y calificación, y tener visibilidad del avance y la entrega de lo pedido |
| **Administrador** | Administra y supervisa la plataforma | Gestionar usuarios y roles, revisar incidencias y ver el estado general de la actividad |

Una misma cuenta puede tener los roles Cliente y Freelancer (ver [`02-roles-permisos.md`](./02-roles-permisos.md)).

## Alcance del MVP

### Dentro del alcance

- Autenticación con roles (Freelancer, Cliente y Administrador)
- Perfil de Freelancer con **alias público**, habilidades, **historial de entregas** y **rating**
- Solicitudes de trabajo del cliente con monto propuesto y seguimiento del encargo
- Flujo de **confirmación por etapas** entre las partes:
  1. El cliente reporta el envío del **50 % inicial** y el Freelancer confirma su recepción
  2. **Carga del entregable** (enlace externo) por parte del Freelancer
  3. El cliente da conformidad y reporta el **50 % final**; el Freelancer confirma su recepción y se cierra el acuerdo, con calificación
- Incidencias: apertura de disputas y resolución por el Administrador
- Despliegue en producción con CI/CD y monitoreo básico

### Fuera del alcance (por ahora)

- ❌ Pasarela de pagos integrada, cobros automáticos o custodia bancaria de fondos
- ❌ Subida de archivos (los entregables se comparten por enlace externo)
- ❌ Notificaciones por correo electrónico o WhatsApp
- ❌ Chat en tiempo real complejo o videollamada integrada
- ❌ App móvil nativa
- ❌ Resolución automatizada de disputas o reembolsos desde la app
- ❌ **Rol Tutor y agenda de asesorías** (ver Roadmap)

## Roadmap: funcionalidades a futuro

### Rol Tutor y agenda de asesorías

Se dejó fuera del MVP para asegurar que el flujo principal quede completo. Cuando se incorpore, incluiría:

- Perfil de Tutor con tarifa por hora y **horario semanal recurrente**
- Reserva de asesorías dentro de un bloque disponible, sin solapamientos
- Cálculo del precio de la asesoría (tarifa × duración)
- Un hito de ejecución que marca la asesoría como dada, sin entregable
- Reglas de no correlación entre los perfiles de Tutor y Freelancer de una misma cuenta

El diseño del MVP (acuerdos por etapas, roles múltiples, reputación derivada del historial) está pensado para que el Tutor se pueda agregar sin rehacer lo existente.

## Consideraciones éticas y legales

- **Integridad académica:** algunas instituciones consideran fraude académico encargar tareas o proyectos. La plataforma debe dejarlo claro en sus términos de uso y delegar en el cliente el cumplimiento de las normas de su institución. Los **trabajos de grado y tesis hechos por encargo** quedan excluidos de los servicios permitidos.
- **Privacidad:** el alias protege la identidad pública del Freelancer, no lo exime frente a la ley. Sus datos reales solo se revelan por orden de una autoridad competente.
- **Pagos sin custodia:** al no haber custodia de fondos, el riesgo de impago se mitiga con reputación y trazabilidad; la plataforma no lo elimina.

> Este es un proyecto con fines de practicar el desarrollo de paginas web

## Métricas de éxito del MVP

- Un cliente puede consultar perfiles (con alias, rating e historial) y solicitar un trabajo en **menos de 3 minutos**.
- Un acuerdo completa su ciclo de confirmaciones (50 % inicial → entrega → 50 % final) con **trazabilidad de estados sin ambigüedades** en la plataforma.
- Un Freelancer actualiza el estado de su encargo en **1 o 2 clics** desde su panel.
- La aplicación está **desplegada en producción con URL pública**, el pipeline de CI/CD está en verde y el monitoreo activo reporta disponibilidad.