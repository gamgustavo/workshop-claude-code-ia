# 2.5 — Modelo de permisos y control administrativo de servidores MCP

## Alcances de un servidor MCP en Claude Code
| Alcance | Dónde se guarda | Quién lo ve |
|---|---|---|
| `local` (por defecto) | `~/.claude.json`, ligado al proyecto | Solo tú, solo este proyecto |
| `project` | `.mcp.json` en la raíz del repo | Todo el equipo (cada quien debe aprobarlo la primera vez) |
| `user` | `~/.claude.json` global | Tú, en todos tus proyectos |

```powershell
# Agregar el servidor de este repo con alcance de proyecto (ya está en .mcp.json)
claude mcp add --scope project solicitudes -- node mcp/solicitudes-server.mjs
claude mcp list
claude mcp get solicitudes
```
Dentro de Claude Code: `/mcp` muestra estado, herramientas y permite autenticar servidores remotos.

## Secretos
Nunca escribas llaves en `.mcp.json`. Usa expansión de variables de entorno:
```json
{ "mcpServers": { "api": { "type": "http", "url": "https://api.ejemplo.com/mcp",
    "headers": { "Authorization": "Bearer ${API_TOKEN}" } } } }
```

## Permisos de herramientas (`.claude/settings.json`)
```json
{ "permissions": {
    "allow": ["mcp__solicitudes__*", "Bash(npm run validate)"],
    "deny":  ["Read(./.env)", "Bash(rm -rf:*)"] } }
```
- Formato de herramientas MCP: `mcp__<servidor>__<herramienta>` (o `mcp__<servidor>` / `mcp__<servidor>__*` para todas).
- **deny gana sobre allow.** Lo no listado → Claude pide confirmación.
- Los hooks `PreToolUse` pueden endurecer aún más (ver `scripts/hooks/guard-bash.mjs`).

## Control administrativo (organizaciones)
- **Configuración gestionada** (managed settings): política a nivel de máquina/organización que los usuarios no pueden sobrescribir.
- **Lista blanca / lista negra de servidores MCP** (`allowedMcpServers` / `deniedMcpServers` en la configuración gestionada):
  la organización decide qué servidores pueden usarse, por nombre, comando o URL.
- **Servidor MCP gestionado** (`managed-mcp.json`): conjunto fijo de servidores aprobados por TI.
- Verifica los nombres exactos de claves y rutas en la documentación vigente de Claude Code (*Settings* y *MCP*), cambian entre versiones.

## Principio rector
Mínimo privilegio en **tres** niveles: (1) el servidor solo expone lo necesario (solo lectura), (2) el agente solo recibe las herramientas que su rol requiere, (3) la política (permisos/hooks) bloquea lo demás.

## Ejercicio
1. Ejecuta `claude mcp list`. ¿Aparece `solicitudes`?
2. Quita `"mcp__solicitudes__*"` de `allow` y pide estadísticas: observa el prompt de permiso.
3. Añade a `deny` una sola herramienta (`mcp__solicitudes__obtener_solicitud`) y pide el texto de SOL-001. ¿Qué hace Claude?
