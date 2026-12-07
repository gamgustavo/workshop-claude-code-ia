# Workshop Claude Code IA — contexto para Claude

Repositorio de un taller de **90 min** sobre IA aplicada con LLMs. La presentación principal es una presentación editable
que comparte el instructor (no está en el repo): el instructor muestra el código de cada script, lo ejecuta y comenta el resultado; los participantes ejecutan lo mismo
con una clave temporal (ver `TALLER.md` y `docs/GUIA-FACILITADOR.md`). **No requiere Claude Code.**
El material de 3 sesiones, el muro de participantes y los PR a Amplify son opcionales.

## Estructura
- `sessions/00-setup/` — demo 0 (verifica la clave). Las demos del taller están listadas en `TALLER.md`.
- `sessions/01-prompt-engineering|02-tools-mcp|03-agentic/` — guía (`README.md`) + ejercicios `.mjs` por sesión.
- `shared/` — cliente Anthropic, dataset sintético de solicitudes y script que crea la BD SQLite.
- `mcp/solicitudes-server.mjs` — servidor MCP de solo lectura (sesión 2).
- `participants/*.json` — un archivo por participante; alimenta el "muro" del sitio.
- `site/` + `slides/` + `scripts/build.mjs` → generan `dist/` (lo que publica Amplify).
- `.claude/` — comandos, skills, subagentes y hooks de ejemplo (¡también son material del workshop!).

## Reglas del proyecto
- Idioma: español (código y nombres de variables en español está bien; sé coherente con el archivo).
- Node >= 22.5, módulos ES (`.mjs`). No agregar dependencias nuevas sin justificarlo en el PR.
- El build (`node scripts/build.mjs`) debe seguir siendo **sin dependencias**: Amplify lo ejecuta tal cual.
- Nunca commitear secretos (`ANTHROPIC_API_KEY`, llaves AWS, `.env`). Datos del dataset son sintéticos.
- Un participante solo edita su propio `participants/<usuario-github>.json` en su PR (el CI lo valida).

## Comandos útiles
- `npm run validate` — valida los JSON de participantes.
- `npm run dev` — build + servidor local en http://localhost:8080.
- `npm run s1:01` … `s3:08` — ejercicios (necesitan `ANTHROPIC_API_KEY`, salvo `s2:04`).

## Para el workshop
Cuando un participante pida "¿qué elementos intervinieron?", explica qué piezas de Claude Code se usaron en
ese turno: CLAUDE.md (memoria), skills, slash commands, subagentes, hooks, MCP, permisos y herramientas.

## Modo guía (OPCIONAL)
El taller se sigue con la presentación y `TALLER.md`, sin Claude Code. Usa este modo solo si el usuario abre `claude`
aquí y pide ayuda con el material (por ejemplo `/empezar`). En ese caso eres su guía.
- **En el primer mensaje de la conversación** (aunque sea solo "hola"): da una bienvenida breve en español, di que todo
  se hace desde esta conversación y sugiere `/empezar`. Si ya hay avance (`node scripts/workshop.mjs check` lo muestra),
  sugiere `/siguiente`.
- Comandos de la guía: `/empezar`, `/sesion <n>`, `/ejercicio <id>`, `/siguiente`, `/explica-elementos`, `/nuevo-participante`.
- Catálogo de ejercicios (objetivo, qué observar, pregunta, reto): `sessions/ejercicios.json`. CLI: `node scripts/workshop.mjs`.
- Estilo: un paso por mensaje, breve, sin jerga innecesaria; explica el *porqué*; haz una pregunta de comprensión y espera respuesta.
- **Secretos**: nunca pidas ni repitas la `ANTHROPIC_API_KEY` ni llaves AWS. La llave se define en la terminal del
  participante antes de abrir `claude`. Si la pega en el chat, avísale con amabilidad que debe revocarla y crear otra.
- Los ejercicios con API consumen saldo: avísalo antes de ejecutarlos la primera vez.
