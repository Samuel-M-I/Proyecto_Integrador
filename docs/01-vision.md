# 01- Vision del producto

## El problema:

Muchos estudiantes y perfiles técnicos encuentran en las asesorías académicas y el desarrollo de tareas o proyectos una fuente de ingresos, pero operan de forma informal y desordenada. Esto genera problemas concretos:

- **Falta de visibilidad de disponibilidad.** Al tutor le cuesta publicar y actualizar sus horarios libres de forma clara.
- **Alcance limitado.** El crecimiento suele quedar restringido a grupos pequeños o al boca a boca.
- **Riesgo de exposición o conflictos.** No existe un mecanismo claro para resguardar la confidencialidad entre quien solicita el apoyo y quien lo realiza si surge algún inconveniente.
- **Incertidumbre sobre la confiabilidad.** Es difícil saber de antemano qué tutores o desarrolladores cumplen bien y a tiempo.
- **Incumplimiento en los pagos.** Falta certeza de que el cliente responda económicamente por el avance y el cierre de lo acordado.
- **Incumplimiento en las entregas.** No hay claridad ni trazabilidad suficiente para asegurar que el desarrollador o tutor cumpla con lo pactado.


## La solucion: {Nombre de la página web}

**{Nombre de la página web}** es una aplicación web que actúa como mediador entre tutores, desarrolladores de tareas/proyectos y clientes, centralizando la disponibilidad, la reputación mediante alias e historial, y el seguimiento de acuerdos por etapas.

> **Declaración de visión**  
> Para **estudiantes y clientes que buscan asesorías o apoyo en tareas/proyectos, junto con tutores y desarrolladores que ofrecen estos servicios**, **{Nombre de la página web}** es una **aplicación web** que **organiza la agenda, respalda la reputación con alias e historial de entregas, y coordina el avance mediante confirmaciones por etapas**. A diferencia de gestionar todo por chats sueltos o grupos informales, **mantiene un flujo ordenado, protege la identidad pública del colaborador y deja trazabilidad de cada hito acordado**.

## Usuarios

| Usuario | Quién es | Qué necesita |
|---|---|---|
| **Tutor** | Brinda asesorías académicas o técnicas | Una agenda clara donde pueda publicar, concertar y organizar sus horarios y sesiones |
| **Desarrollador de tareas** | Realiza tareas, ejercicios o proyectos | Operar bajo un alias público para cuidar su privacidad, construir historial/rating y tener certeza de que se avance en orden |
| **Cliente** | Quien solicita asesorías, tareas o proyectos | Encontrar perfiles confiables por su historial y calificación, y tener visibilidad del avance y entrega de lo pedido |
| **Gerente / Administrador** | Administra y supervisa la plataforma | Gestionar usuarios/roles, revisar incidencias y ver el estado general de la actividad |

## Alcance del MVP 

### Dentro del alcance

- Autenticación con roles (tutor, desarrollador, cliente y gerente/administrador)
- Perfiles con **alias público**, habilidades, disponibilidad, **historial de entregas** y **rating**
- Agenda de asesorías y gestión de solicitudes/entregas de tareas o proyectos
- Flujo de **confirmación por etapas** entre las partes:
  1. Confirmación del envío del **50% del pago** (por parte del cliente y/o validación del acuerdo)
  2. **Carga del trabajo** o realización de la asesoría
  3. Confirmación de la otra parte (recepción/conformidad y cierre, con calificación)
- Despliegue en producción con CI/CD y monitoreo básico

### FUera del alcance (por ahora)

- ❌ Pasarela de pagos integrada, cobros automáticos o custodia bancaria de fondos
- ❌ Notificaciones por correo electrónico o WhatsApp
- ❌ Chat en tiempo real complejo o videollamada integrada
- ❌ App móvil nativa
- ❌ Resolución automatizada de disputas o reembolsos desde la app

## Métricas de exito del MVP

- Un cliente puede consultar perfiles (con alias, rating e historial) y agendar una asesoría o solicitar un trabajo en **menos de 3 minutos**.
- Un acuerdo completa su ciclo de confirmaciones (50% → carga/entrega → confirmación final) con **trazabilidad de estados sin ambigüedades** en la plataforma.
- Un tutor o desarrollador actualiza su disponibilidad o el estado de su encargo en **1 o 2 clics** desde su panel.
- La aplicación está **desplegada en producción con URL pública**, el pipeline de CI/CD está en verde y el monitoreo activo reporta disponibilidad.