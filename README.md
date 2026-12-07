# Workshop Claude Code & IA · ITZ Data

Tres sesiones prácticas de **90 minutos** sobre IA con Claude. Clonas este repo, haces los ejercicios con
Claude Code y envías **Pull Requests**; al hacer merge, **AWS Amplify** despliega el sitio.

🌐 Sitio: https://main.d34jy34q9pj877.amplifyapp.com · 📺 Diapositivas: `/slides/`

| Sesión | Tema | Guía |
|---|---|---|
| 1 | Prompt engineering y salida estructurada | [`sessions/01-prompt-engineering`](sessions/01-prompt-engineering/README.md) |
| 2 | Diseño de herramientas e integración MCP | [`sessions/02-tools-mcp`](sessions/02-tools-mcp/README.md) |
| 3 | Arquitectura agéntica y orquestación | [`sessions/03-agentic`](sessions/03-agentic/README.md) |

## Inicio rápido (5 min)

Requisitos: **Node ≥ 22.5**, Git, [Claude Code](https://claude.com/claude-code) y una `ANTHROPIC_API_KEY`.

```powershell
# 1. Haz fork en GitHub, luego:
git clone https://github.com/<tu-usuario>/workshop-claude-code-ia.git
cd workshop-claude-code-ia
npm install

# 2. Tu API key SOLO en tu terminal (nunca en el repo)
$env:ANTHROPIC_API_KEY = "sk-ant-..."

# 3. Abre Claude Code: él te da la bienvenida y te guía
claude
```
Dentro de Claude Code escribe **`/empezar`**: revisa tu entorno, te ayuda a instalar lo que falte y te explica cómo seguir.

### Todo se hace desde la conversación con Claude
| Comando | Qué hace |
|---|---|
| `/empezar` | Bienvenida, diagnóstico del entorno e instalación guiada |
| `/sesion 1` | Agenda de la sesión (1, 2 o 3) |
| `/ejercicio 1.1` | Guía paso a paso: explica, ejecuta, interpreta tu salida, te pregunta y te propone un reto |
| `/siguiente` | Te lleva al próximo ejercicio pendiente (guarda tu avance en `.workshop-state/`) |
| `/explica-elementos` | Qué piezas de Claude Code intervinieron |
| `/nuevo-participante <usuario> "Rol"` | Crea tu ficha para el muro del sitio |

> La `ANTHROPIC_API_KEY` se define en **tu** terminal *antes* de abrir `claude` (nunca en el chat). Catálogo de ejercicios: `sessions/ejercicios.json`.

## ¿Qué elementos de Claude Code intervienen?
Este repo está equipado para *verlos funcionar*:

| Elemento | Archivo | Se activa cuando… |
|---|---|---|
| Memoria | `CLAUDE.md` | Siempre al iniciar |
| Slash commands | `.claude/commands/*.md` | Escribes `/nombre` |
| Skill | `.claude/skills/clasificar-solicitud/` | Pegas el texto de una solicitud |
| Subagente | `.claude/agents/revisor-independiente.md` | Pides una revisión independiente |
| Hooks | `.claude/settings.json`, `scripts/hooks/` | Inicio de sesión, antes/después de usar herramientas |
| MCP | `.mcp.json`, `mcp/solicitudes-server.mjs` | Preguntas por las solicitudes |
| Permisos | `.claude/settings.json` | Una herramienta pide ejecutarse |

Después de cualquier prompt: `/explica-elementos` (o `node scripts/show-trace.mjs`).

## Flujo de contribución → despliegue
```
fork → rama → cambios (con Claude Code) → npm run validate → PR → CI → merge a main → Amplify build → sitio actualizado
```
Detalles en [CONTRIBUTING.md](CONTRIBUTING.md). Despliegue y administración en [docs/DEPLOY.md](docs/DEPLOY.md).

## Estructura
```
sessions/        guías y ejercicios por sesión
shared/          cliente Anthropic, dataset sintético, creación de la BD SQLite
mcp/             servidor MCP de solo lectura
participants/    una ficha JSON por participante (alimenta el muro del sitio)
site/ slides/    sitio y presentaciones → scripts/build.mjs → dist/
.claude/         comandos, skills, subagentes y settings (hooks, permisos)
.github/         CI, PR template, workflow de @claude
amplify.yml      build de Amplify
```

> Los datos de `shared/data/` son **sintéticos**. No incluyas datos personales reales en ningún ejercicio ni PR.
