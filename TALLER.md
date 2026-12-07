# Taller: IA aplicada con LLMs (90 min)

Sigues la presentación del instructor y **ejecutas los mismos comandos en tu máquina**. No necesitas ninguna herramienta
especial: solo Node, Git y una terminal.

📺 La presentación la proyecta el instructor. Todo lo que necesitas para ejecutar cada demo está en este archivo.

## 1. Requisitos
- **Node 22.5 o superior** (`node -v`) y **Git**
- Una terminal: PowerShell, cmd, Git Bash, macOS o Linux

## 2. Preparación (una sola vez)
```powershell
git clone <URL-del-repo>
cd <carpeta-del-repo>
npm install
```

## 3. Clave temporal (la comparte el instructor durante la sesión)

Se define como **variable de entorno en tu terminal**. Nunca en archivos, en el repo ni en un chat.
Escribe el comando que corresponda a **tu** terminal y reemplaza el valor:

| Terminal | Comando |
|---|---|
| PowerShell | `$env:ANTHROPIC_API_KEY = "la-clave"` |
| cmd | `set ANTHROPIC_API_KEY=la-clave` |
| Git Bash / macOS / Linux | `export ANTHROPIC_API_KEY="la-clave"` |

- Vale solo para esa ventana: si abres otra terminal, vuelve a definirla.
- La clave se **revoca al terminar el taller**. No la guardes ni la reutilices.
- Verifica con `npm run s0:00`. Si no responde, levanta la mano; **no pegues la clave** en ningún lado.

> Por defecto se usa un modelo pequeño y económico. Cada demo hace pocas llamadas y limita la salida con `max_tokens`.

## 4. Demos en orden

Para cada una: lee el código en el archivo y líneas indicados, ejecuta el comando y compara con lo que explica el instructor.

| # | Concepto | Comando | Archivo (líneas clave) |
|---|---|---|---|
| 0 | Una llamada a un LLM: tokens y `stop_reason` | `npm run s0:00` | `sessions/00-setup/00-hola.mjs` |
| 1.1 | Prompt vago vs explícito | `npm run s1:01` · `npm run s1:01 -- SOL-012` | `sessions/01-prompt-engineering/01-system-prompt.mjs` (5; 7–23) |
| 1.2 | Ejemplos (few-shot) | `npm run s1:02` | `…/02-few-shot.mjs` (9–18; 24–27) |
| 1.3 | Salida estructurada con esquema | `npm run s1:03` | `…/03-structured-output.mjs` (6–30; 39) |
| 1.4 | Validación y reintento | `npm run s1:04` | `…/04-validation-retry.mjs` (15–21; 27–47) |
| 1.8 | Confianza y enrutamiento a personas | `npm run s1:07` | `…/07-confidence-routing.mjs` (6–19; 30–41) |
| 2.1 | Diseño de herramientas | `npm run s2:01` | `sessions/02-tools-mcp/01-tool-design.mjs` (6–35) |
| 2.2 | Errores estructurados | `npm run s2:02 -- SOL-500` · `-- SOL-403` | `…/02-structured-errors.mjs` (8–19; 40) |
| 2.4 | Servidor MCP probado sin modelo (**sin clave**) | `npm run s2:04` | `…/04-mcp-client.mjs` y `mcp/solicitudes-server.mjs` |
| 3.1 | El bucle agéntico | `npm run s3:01` | `sessions/03-agentic/lib.mjs` (38–58) |
| 3.5 | Reglas de negocio en código | `npm run s3:05` | `…/05-programmatic-enforcement.mjs` (15–37) |

## 5. Retos opcionales
Cada script termina con una sugerencia (`👉`). Ejemplos: probar otra solicitud (`-- SOL-012`), añadir un ejemplo
en `02-few-shot.mjs`, cambiar el umbral en `07-confidence-routing.mjs`, o comparar modelos:

```powershell
$env:MODEL = "claude-sonnet-5-5"; npm run s1:01
```

## 6. Para seguir en casa
`npm run s1:05 -- --dry` (lotes, sin costo) · `s1:06` · `s2:03` · `s2:07` · `s3:03` · `s3:07`. Más detalle en `sessions/`
y `sessions/ejercicios.json`.

## Problemas frecuentes
| Síntoma | Qué hacer |
|---|---|
| `Falta ANTHROPIC_API_KEY` | La variable no está definida en **esta** terminal. Repite el paso 3 en la misma ventana. |
| `401` / `authentication_error` | Clave mal copiada o ya revocada. Pídele una al instructor. |
| `Cannot find module` | Falta `npm install`, o estás fuera de la carpeta del repo. |
| Versión de Node antigua | Instala Node 22.5 o superior. |
| `429` / límite de uso | Espera unos segundos y reintenta; el instructor puede ajustar el límite. |
| La salida difiere de la del instructor | Es normal: los modelos no son 100% deterministas. Lo importante es la idea. |
