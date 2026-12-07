# Taller de IA aplicada con LLMs · ITZ Data

Taller de **90 minutos** con demos en vivo: el instructor explica un concepto, abre el código, ejecuta el script y
comenta el resultado. Tú ejecutas lo mismo en tu máquina. No se necesita ninguna herramienta especial: Node, Git y una terminal.

| Si eres… | Empieza aquí |
|---|---|
| **Participante** | [`TALLER.md`](TALLER.md): preparación, clave temporal y las demos en orden |
| **Instructor** | [`docs/GUIA-FACILITADOR.md`](docs/GUIA-FACILITADOR.md): antes / durante / después, agenda minuto a minuto, costo |
| **Presentación** | Presentación editable que comparte el instructor; el guion completo de las demos está en `TALLER.md` |

## Qué se ve (11 demos)
| Bloque | Concepto | Comando |
|---|---|---|
| Fundamentos | Una llamada a un LLM: tokens y `stop_reason` | `npm run s0:00` |
| Prompts | Vago vs explícito · ejemplos (few-shot) | `npm run s1:01` · `s1:02` |
| Salida estructurada | Esquema como contrato · validación y reintento | `npm run s1:03` · `s1:04` |
| Confianza | Calibración y revisión humana | `npm run s1:07` |
| Herramientas y MCP | Diseño · errores estructurados · servidor MCP sin modelo | `npm run s2:01` · `s2:02` · `s2:04` |
| Agentes | Bucle agéntico · reglas de negocio en código | `npm run s3:01` · `s3:05` |

## Inicio rápido
```powershell
git clone <URL-del-repo>
cd <carpeta-del-repo>
npm install
$env:ANTHROPIC_API_KEY = "la-clave-temporal"   # PowerShell; ver TALLER.md para cmd / bash
npm run s0:00
```
La clave la comparte el instructor durante la sesión y se **revoca al terminar**. Va solo en tu terminal: nunca en el repo ni en un chat.
Por defecto se usa un modelo pequeño y económico (`shared/client.mjs`; cámbialo con la variable `MODEL`).

## Estructura
```
TALLER.md          guía del participante
docs/              guía del facilitador y despliegue
slides/            diapositivas del material extendido (s1–s3)
sessions/          scripts de las demos (00-setup, 01-prompt-engineering, 02-tools-mcp, 03-agentic)
shared/            cliente Anthropic, dataset sintético, creación de la BD SQLite
mcp/               servidor MCP de solo lectura
```

## Material extendido (opcional)
- **3 sesiones completas** de 90 min: `sessions/*/README.md`, `slides/s1|s2|s3.html` y el catálogo `sessions/ejercicios.json`
  (26 ejercicios; más demos como lotes, multi-pasada, tool_choice, patrones multi-agente, Agent SDK, hooks y sesiones).
- **Claude Code** (opcional): el repo incluye ejemplos de `CLAUDE.md`, comandos, skill, subagente, hooks y MCP en `.claude/` y `.mcp.json`.
  Si abres `claude` aquí, escribe `/empezar` para una guía conversacional. No es necesario para el taller.
- **Muro de participantes y PR a Amplify:** [`CONTRIBUTING.md`](CONTRIBUTING.md) y [`docs/DEPLOY.md`](docs/DEPLOY.md).

> Los datos de `shared/data/` son **sintéticos**. No incluyas datos personales reales en ningún ejercicio.
