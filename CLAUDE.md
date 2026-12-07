# Workshop Claude Code IA — contexto para Claude

Repositorio de un workshop (3 sesiones de 90 min) sobre IA con Claude. Los participantes clonan este repo,
hacen ejercicios y abren Pull Requests que se despliegan automáticamente en AWS Amplify.

## Estructura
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
