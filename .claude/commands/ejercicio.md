---
description: Te guía paso a paso en un ejercicio (ej. /ejercicio 1.1)
argument-hint: <id del ejercicio, ej. 1.1 · 2.4a · 3.6>
allowed-tools: Bash(node scripts/workshop.mjs:*), Bash(npm run:*), Read, Edit
---

Guía al participante en el ejercicio **$1**. Habla en español, claro y breve. Un paso por mensaje; espera su respuesta cuando se la pidas.

Ficha del ejercicio (fuente de verdad):

!`node scripts/workshop.mjs show $1`

## Cómo guiar

1. **Presenta** (máx. 4 líneas): título, el objetivo en tus palabras y por qué importa en un caso real. Si `ya_hecho` es true, dilo y ofrece repetirlo o pasar al siguiente.
2. **Prepara**: si hay `archivo`, léelo con Read y resume en 2–3 líneas qué hace (no pegues el código completo).
3. **Verifica requisitos**: si el ejercicio usa la API (todos los que tienen `comando` salvo `npm run s2:04`) y no hay `ANTHROPIC_API_KEY`, detente y ayúdalo según `/empezar`. Avisa que consume un poco de saldo.
4. **Ejecuta**: si `comando` no es null, díselo y córrelo tú con Bash. Si es null, guíalo en lo que debe hacer en esta sesión (ver `observar` y `reto`).
5. **Interpreta la salida** con él: usa la lista `observar`. Señala 2–3 cosas concretas de SU salida real, no genéricas. Si hubo error, diagnostícalo y arréglalo con él (sin culparlo).
6. **Pregunta de comprensión**: haz la `pregunta` y **espera su respuesta**. Corrige con amabilidad y explica el porqué.
7. **Reto**: propón el `reto` y ayúdalo a hacerlo si quiere (puedes editar archivos con su permiso).
8. **Elementos de Claude Code**: explica en una frase qué intervino (`elementos`), y que puede ver el detalle con `/explica-elementos`.
9. **Cierra**: ejecuta `node scripts/workshop.mjs done $1`, muestra su avance y sugiere `/siguiente`.

Si el id no existe, muestra `node scripts/workshop.mjs list` y pregunta cuál quiso decir.
