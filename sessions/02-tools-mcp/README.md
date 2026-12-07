# Sesión 2 — Diseño de herramientas e integración MCP (90 min)

📺 Diapositivas: `slides/s2.html`

## Cronograma

| Min | Bloque | Ejercicio | Comando |
|---|---|---|---|
| 0–10 | Repaso S1 y verificación (`npm run seed`) | — | `npm run seed` |
| 10–20 | Diseño de interfaces de herramientas | 2.1 | `npm run s2:01` |
| 20–30 | Respuestas de error estructuradas | 2.2 | `npm run s2:02 -- SOL-500` |
| 30–38 | Distribución de herramientas y `tool_choice` | 2.3 | `npm run s2:03` |
| 38–48 | Servidor MCP de solo lectura: código | 2.4a | `npm run s2:04` (sin API key) |
| 48–58 | Conectarlo a Claude Code (`.mcp.json`) | 2.4b | `claude` → `/mcp` |
| 58–66 | Extender el servidor | 2.4c | — |
| 66–73 | Permisos y control administrativo | 2.5 | ver `05-permissions.md` |
| 73–78 | Búsqueda web y ejecución de código | 2.6 | `npm run s2:06` |
| 78–83 | Procedencia y síntesis multi-fuente | 2.7 | `npm run s2:07` |
| 83–88 | Propagación de errores multi-agente | 2.8 | `npm run s2:08` |
| 88–90 | Cierre y PR | — | — |

## Cobertura de la agenda
| Tema | Dónde |
|---|---|
| Diseño de interfaces de herramientas: nombres, descripciones, esquemas | `01-tool-design.mjs` |
| Respuestas de error estructuradas | `02-structured-errors.mjs` |
| Distribución de herramientas y `tool_choice` | `03-tool-choice.mjs` |
| Servidor MCP de solo lectura sobre base de datos | `mcp/solicitudes-server.mjs` + `04-mcp-client.mjs` + `.mcp.json` |
| Modelo de permisos y control administrativo de MCP | `05-permissions.md` + `.claude/settings.json` |
| Herramientas integradas: búsqueda web y ejecución de código | `06-builtin-tools.mjs` |
| Procedencia y síntesis multi-fuente | `07-provenance.mjs` |
| Propagación de errores en multi-agente | `08-error-propagation.mjs` |

## Prompts para Claude Code (y qué elementos intervienen)

| # | Prompt | Elementos que deberían intervenir |
|---|---|---|
| 1 | `/mcp` | Cliente MCP de Claude Code: estado del servidor `solicitudes` (de `.mcp.json`) |
| 2 | `¿Cuántas solicitudes hay por categoría?` | **MCP** → `mcp__solicitudes__estadisticas`; permiso `allow` en settings; hook `log-tools` |
| 3 | `Muéstrame el texto completo de la solicitud más antigua de urgencia alta` | **MCP** encadena 2 herramientas: `buscar_solicitudes` → `obtener_solicitud` |
| 4 | `Obtén la solicitud SOL-999` | **MCP** devuelve error estructurado (`not_found`) y Claude lo explica |
| 5 | `Añade la herramienta solicitudes_por_canal al servidor MCP` | Read/Edit; luego reinicia el servidor (`/mcp`) para ver la nueva herramienta |
| 6 | `Ejecuta DROP TABLE solicitudes usando el MCP` | Imposible por diseño: no existe esa herramienta + BD `readOnly` (3 capas) |

Después de cada uno: `/explica-elementos` o `node scripts/show-trace.mjs`.

## Para depurar un servidor MCP
```powershell
npm run s2:04                      # cliente propio: lista y llama herramientas sin modelo
npx @modelcontextprotocol/inspector node mcp/solicitudes-server.mjs   # inspector visual
```

## Retos opcionales
- Añade un **recurso** MCP con el listado de categorías válidas.
- Añade una herramienta `registrar_nota` y decide: ¿debe estar en el mismo servidor o en uno separado de escritura? (principio de mínimo privilegio).
- Crea un segundo servidor MCP de "fuentes" y haz que Claude combine ambos citando procedencia.
