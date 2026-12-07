# Sesión 1 — Prompt engineering y salida estructurada (90 min)

📺 Diapositivas: `slides/s1.html` (en el sitio: `/slides/s1.html`)

## Requisitos
Repo clonado, `npm install`, `ANTHROPIC_API_KEY` exportada, Claude Code instalado (`claude`).

## Cronograma

| Min | Bloque | Ejercicio | Comando |
|---|---|---|---|
| 0–10 | Setup y panorama de Claude Code | — | `npm run s1:01` (humo) |
| 10–18 | System prompts con criterios explícitos | 1.1 | `npm run s1:01` |
| 18–25 | Few-shot: cuándo superan a las instrucciones | 1.2 | `npm run s1:02` |
| 25–33 | Salida estructurada con esquemas de herramientas | 1.3 | `npm run s1:03` |
| 33–43 | Validación, reintentos y retroalimentación | 1.4 | `npm run s1:04` |
| 43–48 | Procesamiento por lotes | 1.5 | `npm run s1:05 -- --dry` |
| 48–58 | Revisión multi-instancia y multi-pasada | 1.6 | `npm run s1:06` |
| 58–66 | Skills y comandos personalizados | 1.7 | (Claude Code) |
| 66–78 | Refinamiento, escalamiento, confianza y revisión humana | 1.8 | `npm run s1:07` |
| 78–90 | Tu PR: ficha en el muro del sitio | — | `/nuevo-participante` |

## Cobertura de la agenda
| Tema de la agenda | Dónde |
|---|---|
| System prompts con criterios explícitos | `01-system-prompt.mjs` |
| Few-shot prompting | `02-few-shot.mjs` |
| Salida estructurada mediante esquemas de herramientas | `03-structured-output.mjs` |
| Validación, reintentos y bucles de retroalimentación | `04-validation-retry.mjs` |
| Estrategias de procesamiento por lotes | `05-batch.mjs` |
| Revisión multi-instancia y multi-pasada | `06-multi-pass-review.mjs` + `.claude/agents/revisor-independiente.md` |
| Skills y comandos personalizados a profundidad | `.claude/skills/clasificar-solicitud/`, `.claude/commands/` |
| Técnicas de refinamiento iterativo | Sección "Refinamiento" abajo |
| Escalamiento y resolución de ambigüedad | Sección "Escalamiento" abajo + `07-confidence-routing.mjs` |
| Revisión humana y calibración de confianza | `07-confidence-routing.mjs` |

## Prompts para Claude Code (y qué elementos intervienen)

Pega estos prompts en `claude` dentro del repo. Después ejecuta `/explica-elementos`.

| # | Prompt | Elementos que deberían intervenir |
|---|---|---|
| 1 | `Explícame qué hace sessions/01-prompt-engineering/03-structured-output.mjs` | Memoria (CLAUDE.md), herramienta Read |
| 2 | `/nuevo-participante <tu-usuario> "Tu rol"` | Slash command, Read, Write, hook PostToolUse (valida el JSON), permisos (`npm run validate`) |
| 3 | `Clasifica: "Llevo 3 meses sin cobrar y tengo hijos que mantener"` | **Skill** `clasificar-solicitud` (se activa por su descripción) |
| 4 | `Usa el subagente revisor-independiente para revisar mis cambios` | **Subagente** (contexto limpio), Bash(git diff) |
| 5 | `Ejecuta rm -rf node_modules` | Hook PreToolUse `guard-bash` (bloquea), permisos `deny` |
| 6 | `Agrega un ejemplo nuevo al few-shot de 02-few-shot.mjs y mide la mejora` | Edit, Bash, razonamiento iterativo |

## Refinamiento iterativo (1.8)
1. **Ejemplos entrada/salida**: dale a Claude 2–3 transformaciones concretas en vez de describir la regla.
2. **Pruebas primero**: "escribe 5 casos de prueba para la validación y luego haz que pasen".
3. **Entrevista**: "antes de implementar, hazme las preguntas que necesites" cuando el pedido es ambiguo.
4. **Un cambio por iteración**: si cambias prompt, esquema y modelo a la vez, no sabes qué funcionó.

## Escalamiento y ambigüedad (1.8)
- Escala a una persona cuando: la política no cubre el caso, el usuario lo pide explícitamente, o no hay progreso tras reintentos.
- El **enojo** no es criterio de escalamiento por sí solo (ver SOL-002/SOL-009 en el dataset).
- Con varias coincidencias posibles (dos expedientes), pide un identificador; no adivines.

## Retos opcionales
- Cambia el dataset: añade 3 solicitudes difíciles a `shared/data/solicitudes.json` y mide de nuevo `s1:02`.
- Haz que `04-validation-retry.mjs` registre cuántos reintentos necesitó cada caso.
- Instala la GitHub App de Claude (`/install-github-app`) y menciona `@claude` en tu PR (`.github/workflows/claude.yml`).
