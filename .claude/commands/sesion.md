---
description: Muestra la agenda de una sesión (ej. /sesion 2) y te propone cómo empezar
argument-hint: <1 | 2 | 3>
allowed-tools: Bash(node scripts/workshop.mjs:*), Read
---

Presenta la **Sesión $1** al participante (90 minutos).

Ejercicios de la sesión y su avance:

!`node scripts/workshop.mjs list $1`

1. Lee `sessions/0$1-*/README.md` (usa Glob si hace falta) y resume en una tabla corta el cronograma por bloques (minutos, tema, ejercicio).
2. Cuenta en 2 líneas qué va a lograr al terminar la sesión.
3. Indica dónde están las diapositivas: `slides/pptx/Sesion$1.pptx` (PowerPoint) y `slides/s$1.html`.
4. Propón empezar con `/siguiente` (o `/ejercicio <id>` si quiere saltar a uno).
