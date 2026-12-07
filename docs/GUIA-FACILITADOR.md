# Guía del facilitador — Taller de 90 min

Presentación principal: la presentación editable del taller (26 diapositivas: una por demo, con archivo, líneas,
comando, qué observar y notas del presentador). Se puede exportar a PowerPoint o PDF. No está en el repo.

## Antes de la sesión (el día anterior)
1. **Clave y gasto.** Crea la clave en la Console de Anthropic, dentro de un **Workspace dedicado al taller con límite de gasto**.
   Ese límite es el control real de costo; no dependas solo de los `max_tokens`.
2. **Ensayo completo con tu clave.** Ejecuta las 11 demos en orden (tabla de abajo) y anota si alguna salida te sorprende.
   Los modelos no son deterministas: ten claro qué dirás si el resultado de 1.1 no coincide con "esperado".
3. **Máquina de demostración.** `npm install`, fuente grande en la terminal, presentación en una pestaña y editor con los
   archivos abiertos (usa los números de línea de cada diapositiva `▶ DEMO`).
4. **Participantes.** Envíales `TALLER.md` antes: requisitos (Node ≥ 22.5, Git) y `git clone` + `npm install` ya hechos.
   La clave **no** se envía antes.

## Durante la sesión
- Comparte la clave solo al llegar al **minuto 0–7** (demo 0), por el canal que uses (chat de la reunión o pantalla).
  Recuerda que cualquier cosa pegada en un chat queda registrada: por eso es temporal y con límite.
- Si alguien pega la clave en un sitio público (repo, issue, chat abierto), no pasa nada grave porque se revoca al final,
  pero revócala de inmediato si el límite de gasto se acerca.
- Cada demo: **concepto (diapositiva) → código (archivo y líneas) → ejecutar → comentar la salida**.

## Después de la sesión
- **Revoca la clave** en la Console. Verifica en el uso del Workspace cuánto se gastó (para calibrar la siguiente edición).

## Agenda minuto a minuto

| Min | Bloque | Demo | Comando | Sin clave |
|---|---|---|---|---|
| 0–7 | Fundamentos + verificación | 0 | `npm run s0:00` | |
| 7–25 | Prompts | 1.1 · 1.2 | `s1:01` · `s1:02` | |
| 25–45 | Salida estructurada y validación | 1.3 · 1.4 | `s1:03` · `s1:04` | |
| 45–52 | Confianza y revisión humana | 1.8 | `s1:07` | |
| 52–57 | Pausa | | | |
| 57–75 | Herramientas y MCP | 2.1 · 2.2 · 2.4 | `s2:01` · `s2:02 -- SOL-500` / `-- SOL-403` · `s2:04` | `s2:04` |
| 75–87 | Agentes | 3.1 · 3.5 | `s3:01` · `s3:05` | |
| 87–90 | Cierre | | | |

**Si vas con retraso:** salta 2.2 y 3.1 (los conceptos siguen en las diapositivas). **Si sobra tiempo:** `s1:05 -- --dry`,
`s2:03` o `s1:06`.

## Costo y modelo
- `shared/client.mjs` usa **Haiku** por defecto (el más económico). Para otro modelo: variable `MODEL`.
- La mayor parte del gasto está en `s1:02` y `s1:07` (llaman al modelo 12–24 veces cada una); son pocas llamadas cortas.
  Aun así, **mide en el ensayo** antes de fijar el límite del Workspace: multiplica por el número de participantes.

## Notas sobre cada demo (riesgos conocidos)
| Demo | Qué vigilar |
|---|---|
| 1.1 | El prompt explícito puede no aplicar la regla 2 con un modelo pequeño; úsalo como lección ("controla formato, no garantiza reglas") o prueba `MODEL=claude-sonnet-5-5`. |
| 1.3 / 1.4 / 1.8 | Usan `tool_choice` forzado: con Haiku funciona directo; con Sonnet/Opus el cliente avisa y usa un reintento alterno. |
| 2.2 | El caso SOL-500 falla 2 veces a propósito (transitorio) y luego responde. |
| 2.4 | Funciona sin clave; requiere que exista `shared/data/solicitudes.db` (se genera con `npm run seed` si falta). |
| 3.5 | La segunda constancia debe quedar bloqueada por la regla de negocio. |

## Material extendido (opcional)
Las 3 sesiones completas (`sessions/`, `slides/s1|s2|s3.html`, `sessions/ejercicios.json`) siguen disponibles, y el repo
conserva ejemplos de Claude Code (`CLAUDE.md`, `.claude/`, `.mcp.json`) para quien quiera ir más allá. No hacen falta para el taller.
