# Cómo contribuir (ejercicio de la sesión 1)

El primer ejercicio del workshop es el flujo real de un equipo: **rama → PR → CI → merge → despliegue**.

## Paso a paso
1. **Fork** del repo y clon local (ver README).
2. Rama: `git switch -c participante/<tu-usuario-github>`
3. Crea tu ficha con Claude Code: `/nuevo-participante <tu-usuario> "Tu rol"`
   — o a mano: copia `participants/_ejemplo.json` a `participants/<tu-usuario>.json`.
4. Valida y mira el resultado: `npm run validate && npm run dev` → http://localhost:8080
5. Commit y push:
   ```powershell
   git add participants/<tu-usuario>.json
   git commit -m "feat: agrego mi ficha de participante"
   git push -u origin participante/<tu-usuario>
   ```
6. Abre el **Pull Request** hacia `main` (la plantilla trae el checklist).
7. El **CI** valida (JSON, build, sintaxis, secretos). Si falla, léelo y corrige; puedes pedirle a Claude:
   `"El CI falló con este error, arréglalo"`.
8. Tras el merge, Amplify construye y publica: tu tarjeta aparece en el muro.

## Reglas de la ficha (`participants/<usuario>.json`)
- El archivo se llama exactamente como tu usuario de GitHub y el campo `github` coincide.
- `funcionalidad_favorita` ∈ Prompt engineering · Salida estructurada · Skills · Comandos · Subagentes · Hooks · MCP · Agent SDK · Sesiones
- `mensaje` ≤ 140 caracteres, sin HTML.

## Otras contribuciones bienvenidas (sesiones 2 y 3)
- Un ejemplo nuevo para few-shot o solicitudes difíciles en `shared/data/solicitudes.json`.
- Una herramienta nueva (solo lectura) en `mcp/solicitudes-server.mjs`.
- Un subagente, skill, comando o hook en `.claude/` / `scripts/hooks/`.
- Mejoras a las guías de `sessions/`.

## Reglas
- **Nunca** incluyas llaves (`ANTHROPIC_API_KEY`, AWS) ni `.env`. El CI bloquea patrones de llaves conocidos.
- Un PR = un propósito. Describe qué elementos de Claude Code usaste.
- Sin dependencias nuevas salvo justificación en el PR; el build debe seguir sin dependencias.
