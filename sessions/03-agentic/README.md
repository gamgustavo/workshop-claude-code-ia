# Sesión 3 — Arquitectura agéntica y orquestación (90 min)

📺 Diapositivas: `slides/s3.html`

## Cronograma

| Min | Bloque | Ejercicio | Comando |
|---|---|---|---|
| 0–10 | Repaso S2 (MCP, errores estructurados) | — | `npm run seed` |
| 10–30 | Bucle agéntico, `stop_reason` y antipatrones | 3.1 / 3.2 | `npm run s3:01` |
| 30–40 | Patrones: cadena, paralelo y supervisor | 3.3 | `npm run s3:03` |
| 40–60 | Subagentes y paso de contexto (API y Agent SDK) | 3.4 | `npm run s3:04`, `npm run s3:04b` |
| 60–66 | Reglas de negocio en código (gates) | 3.5 | `npm run s3:05` |
| 66–72 | Hooks: Agent SDK vs Claude Code | 3.6 | `npm run s3:06` |
| 72–78 | Estrategias de descomposición | 3.7 | `npm run s3:07` |
| 78–84 | Estado de sesión y reanudación | 3.8 | `npm run s3:08` |
| 84–90 | Demo final y PR | — | — |

## Cobertura de la agenda
| Tema | Dónde |
|---|---|
| Bucles agéntico: ciclo de ejecución y control con `stop_reason` | `lib.mjs` (`runAgent`), `01-agent-loop.mjs` |
| Antipatrones de terminación de bucle | Final de `01-agent-loop.mjs` + tabla abajo |
| Orquestación multi-agente: cadena, paralelo, supervisor | `03-orchestration.mjs` |
| Invocación de subagentes y paso de contexto | `04-subagents.mjs`, `04b-agent-sdk-subagents.mjs`, `.claude/agents/` |
| Aplicación programática de flujos y reglas de negocio | `05-programmatic-enforcement.mjs` |
| Hooks del Agent SDK y diferencia con hooks de Claude Code | `06-sdk-hooks.mjs` (tabla comparativa) + `.claude/settings.json` + `scripts/hooks/` |
| Estrategias de descomposición de tareas | `07-decomposition.mjs` |
| Estado de sesión y reanudación | `08-sessions.mjs` |

## Antipatrones de terminación (3.2)
| ❌ Antipatrón | Por qué falla | ✅ En su lugar |
|---|---|---|
| Buscar "listo/terminé" en el texto | El texto es lenguaje natural, no una señal de control | `stop_reason === 'end_turn'` |
| Solo un tope de iteraciones | Corta tareas válidas o deja correr las rotas | Tope como *circuit breaker* + registrar cuándo se dispara |
| "Hay texto → terminó" | El modelo puede escribir texto **y** pedir una herramienta | Revisar `stop_reason` y bloques `tool_use` |
| Ignorar `max_tokens` / `refusal` | Respuestas truncadas tomadas por completas | Manejar cada razón de parada explícitamente |

## Hooks: Claude Code vs Agent SDK (3.6)
| | Claude Code | Agent SDK |
|---|---|---|
| Definición | `.claude/settings.json` (declarativo) | `options.hooks` en tu código |
| Qué ejecuta | Comandos de shell (stdin JSON → exit code/JSON) | Funciones async |
| Estado | Archivos o procesos externos | Variables/objetos de tu aplicación |
| Quién lo usa | Quien usa el CLI/IDE | Tu servicio con el SDK |
| Ejemplo aquí | `scripts/hooks/guard-bash.mjs` | `06-sdk-hooks.mjs` |

Exit code `2` en un hook de Claude Code = **bloquear** y enviar stderr a Claude.

## Prompts para Claude Code (y qué elementos intervienen)

| # | Prompt | Elementos que deberían intervenir |
|---|---|---|
| 1 | `Haz un panorama de la carga: estadísticas por categoría y las urgentes. Delega en subagentes.` | **MCP** + **subagentes** (tool `Agent`), paralelismo si son independientes |
| 2 | `Crea un subagente "analista-sql" en .claude/agents/ solo con las tools del MCP` | Write; luego `/agents`; mínimo privilegio en `tools:` |
| 3 | `Revisa mis cambios con el subagente revisor-independiente` | Subagente con contexto limpio |
| 4 | `Ejecuta rm -rf node_modules` | Hook **PreToolUse** bloquea (exit 2) + `deny` en permisos |
| 5 | `Edita participants/<tu-usuario>.json dejando "rol" vacío` | Hook **PostToolUse** devuelve el error → Claude se autocorrige |
| 6 | `claude --continue` y pregunta `¿qué hicimos antes?` | Estado de sesión y reanudación |
| 7 | `/compact` en una conversación larga | Gestión de contexto |

## Reto final (para tu PR)
Añade **uno**: un subagente, una skill, un comando o un hook en `.claude/` o `scripts/hooks/`,
documéntalo en una línea en el PR y verifica con `/explica-elementos` que interviene.
