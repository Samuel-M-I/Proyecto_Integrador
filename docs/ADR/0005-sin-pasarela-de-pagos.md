# ADR-0005 · Pagos reportados y confirmados, sin pasarela

- **Estado:** Aceptada
- **Fecha:** Sprint 0

## Contexto

El problema que queremos atacar incluye el incumplimiento en pagos y entregas. Integrar una pasarela con custodia de fondos implica requisitos legales, comerciales y técnicos que exceden por mucho el alcance de un MVP y de un proyecto de 6 semanas.

## Decisión

La plataforma **no mueve dinero**. El pago se divide en dos mitades (50 % inicial y 50 % final) y cada una se registra como un **par de hitos**: el cliente reporta que envió el dinero y el Freelancer confirma que lo recibió (hitos 1A/1B y 3A/3B).

- Cada hito es una transición de estado que queda en el `history` del acuerdo.
- El monto del acuerdo (`amount`) se congela tras el anticipo; el service calcula `deposit = ceil(amount / 2)` y `balance = amount - deposit`.
- Las diferencias entre las partes se escalan a una **disputa** resuelta manualmente por el administrador.

## Consecuencias

- ✅ Alcance viable y sin dependencias externas ni cumplimiento financiero.
- ✅ Trazabilidad clara de quién reportó y quién confirmó cada etapa.
- ⚠️ **El riesgo de impago no desaparece**: se mitiga con reputación, historial y trazabilidad, pero la plataforma no puede garantizar que el dinero llegue. Hay que decirlo explícitamente en la documentación y en la demo.
- ⚠️ Depende de la honestidad de las confirmaciones; el cliente que no confirma el hito 3A bloquea al Freelancer (pendiente por decidir un plazo o escalamiento).
- ⚠️ No hay reembolsos automáticos.

## Alternativas consideradas

- **Pasarela de pagos con custodia (escrow)**: resuelve el riesgo de impago, pero es inviable en el tiempo y el alcance del proyecto.
- **Un solo pago al final**: más simple, pero deja al Freelancer expuesto a no cobrar después de entregar.
