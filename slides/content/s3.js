window.DECK = {
  session: 'Sesión 3', title: 'Sesión 3 · Arquitectura agéntica y orquestación',
  slides: [
    { t: 'cover', title: 'Sesión 3 · Arquitectura agéntica y orquestación', sub: 'Workshop Claude Code & IA · 90 minutos' },
    { t: 'bullets', kicker: 'AGENDA · 90 MIN', title: 'Qué vamos a hacer hoy', items: [
      '**0–10** Repaso: herramientas y MCP de la sesión 2',
      '**10–30** Bloque A: bucle agéntico, `stop_reason`, anti-patrones',
      '**30–60** Bloque B: patrones multi-agente y subagentes',
      '**60–80** Bloque C: reglas en código, hooks, descomposición, sesiones',
      '**80–90** Demo final y PR' ],
      note: 'Hoy juntamos todo: prompts + herramientas + MCP → un sistema que decide y actúa.' },
    { t: 'flow', kicker: 'CÓMO AVANZAR', title: 'Retoma tu guía en Claude Code', steps: [['1 · {{/sesion 3}}', 'Agenda de hoy y tu avance (si es tu primera vez: {{/empezar}})'], ['2 · {{/ejercicio X}}', 'Claude explica, ejecuta, interpreta tu salida y te pregunta'], ['3 · Responde y haz el reto', 'Aprendes haciendo; puedes pedirle ayuda en cualquier momento'], ['4 · {{/siguiente}}', 'Marca el ejercicio como hecho y te lleva al próximo']], note: 'Usa {{/sesion N}} para ver la agenda y {{/explica-elementos}} para ver qué piezas de Claude Code intervinieron.' },

    { t: 'section', n: '3.1', title: 'El bucle agéntico', min: 'Bloque A · 20 min' },
    { t: 'flow', kicker: '3.1', title: 'Un agente es un bucle', steps: [['1 · Llamar', 'Enviar mensajes + herramientas al modelo'], ['2 · Leer', 'Mirar `stop_reason`'], ['3 · Actuar', 'Si `tool_use`: ejecutar y añadir `tool_result`'], ['4 · Repetir', 'Si `end_turn`: terminar']], note: 'El modelo decide el siguiente paso; tu código ejecuta y devuelve resultados.' },
    { t: 'code', kicker: '3.1', title: 'El bucle canónico', code: "for (let turno = 1; turno <= maxTurns; turno++) {\n  const r = await client.messages.create({ system, tools, messages });\n  messages.push({ role: 'assistant', content: r.content });\n\n  if (r.stop_reason === 'end_turn') return textOf(r);   // terminó\n  if (r.stop_reason !== 'tool_use') break;              // max_tokens, refusal…\n\n  const results = await ejecutarHerramientas(r.content);\n  messages.push({ role: 'user', content: results });    // ← vuelve al modelo\n}", note: '`maxTurns` es un interruptor de seguridad, no el criterio normal de parada.' },
    { t: 'cols', kicker: '3.2', title: 'Antipatrones de terminación', left: { cls: 'bad', h: 'No hagas', items: ['Buscar "listo" en el texto del modelo', 'Parar solo por un tope de iteraciones', 'Asumir que hay texto = terminó', 'Ignorar `max_tokens` / `refusal`'] }, right: { cls: 'good', h: 'Haz', items: ['Decidir por `stop_reason`', 'Tope como **circuit breaker** + log', 'Manejar cada razón de parada', 'Devolver el `tool_result` aunque falle'] }, note: 'El modelo puede escribir texto Y pedir una herramienta en el mismo turno.' },
    { t: 'lab', id: '3.1', min: '8 min', title: 'Mira el bucle girar', goal: 'Un agente que consulta la BD en varios turnos. Observa los stop_reason en el log.', cmd: 'npm run s3:01', prompt: 'Ejecuta s3:01 y cuenta: ¿cuántos turnos usó, qué herramientas\nllamó en cada uno y por qué paró? Ahora baja maxTurns a 2:\n¿qué pasa?' },

    { t: 'section', n: '3.3', title: 'Patrones de orquestación multi-agente', min: 'Bloque B · 30 min' },
    { t: 'table', kicker: '3.3', title: 'Tres patrones, tres usos', head: ['Patrón', 'Cómo funciona', 'Cuándo'], rows: [['Cadena', 'Salida de un paso → entrada del siguiente', 'Pasos conocidos y ordenados'], ['Paralelo', '`Promise.all` de tareas independientes', 'Latencia = el paso más lento'], ['Supervisor', 'Un agente decide y delega dinámicamente', 'El camino depende de lo descubierto']], note: 'Empieza por lo más simple que funcione. La complejidad se paga en depuración.' },
    { t: 'lab', id: '3.3', min: '8 min', title: 'Los tres patrones', goal: 'Mismos datos, tres arquitecturas. Compara latencia, costo y calidad del resultado.', cmd: 'npm run s3:03', prompt: 'Mide cuánto tarda cada patrón en s3:03 (agrega Date.now()).\n¿En cuál sería más barato cambiar a un modelo más pequeño?' },
    { t: 'section', n: '3.4', title: 'Subagentes y paso de contexto', min: 'Bloque B · 20 min' },
    { t: 'bullets', kicker: '3.4', title: 'Un subagente NO hereda tu conversación', items: [
      'Arranca con **contexto vacío**',
      'Todo lo que necesite debe ir **explícito** en su prompt',
      'Dale solo las herramientas que necesita (mínimo privilegio)',
      'Paralelismo: varios `tool_use` en **un mismo turno**',
      'Devuelve un resultado **compacto**, no su historial' ],
      note: 'Si el subagente falla por falta de contexto, el problema suele estar en lo que le pasaste.' },
    { t: 'code', kicker: '3.4', title: 'En Claude Code: .claude/agents/', code: '---\nname: revisor-independiente\ndescription: Revisor con contexto limpio. Úsalo antes de abrir un PR.\ntools: Read, Grep, Glob, Bash(git diff:*)\nmodel: sonnet\n---\nEres un revisor independiente. No viste cómo se produjo el trabajo...', note: 'Con el Agent SDK: `options.agents` + herramienta `Agent`/`Task` (ejercicio s3:04b).' },
    { t: 'lab', id: '3.4', min: '10 min', title: 'Coordinador con subagentes', goal: 'Un coordinador delega en dos especialistas. ¿Los llama en paralelo o uno tras otro?', cmd: 'npm run s3:04\nnpm run s3:04b', prompt: 'Crea un subagente "analista-sql" en .claude/agents/ solo con\nlas herramientas del MCP de solicitudes, y pídele un panorama\nde la carga por canal.' },

    { t: 'section', n: '3.5', title: 'Reglas de negocio en código', min: 'Bloque C · 20 min' },
    { t: 'cols', kicker: '3.5', title: 'Prompt = sugerencia · Código = garantía', left: { cls: 'bad', h: 'Solo en el prompt', code: '"Siempre verifica la identidad\n antes de emitir una constancia."\n\n→ funciona 95% de las veces' }, right: { cls: 'good', h: 'En código (gate)', code: 'emitir_constancia() {\n  if (!estado.verificado)\n    return error("BLOQUEADO...")\n}\n\n→ funciona 100%' }, note: 'Lo que debe cumplirse siempre (pagos, permisos, límites) vive en el código.' },
    { t: 'lab', id: '3.5', min: '5 min', title: 'Puerta de prerrequisito', goal: 'El prompt NO menciona el orden, y aun así el código impide emitir sin verificar. Pide una segunda constancia y mira la política.', cmd: 'npm run s3:05' },
    { t: 'table', kicker: '3.6', title: 'Hooks: Agent SDK vs Claude Code', head: ['', 'Claude Code', 'Agent SDK'], rows: [['Definición', '`.claude/settings.json`', '`options.hooks` en tu código'], ['Ejecuta', 'Comandos de shell (stdin JSON)', 'Funciones async'], ['Estado', 'Archivos / procesos externos', 'Variables y objetos de tu app'], ['Eventos', 'PreToolUse · PostToolUse · SessionStart · Stop…', 'Los mismos conceptos']], note: 'Ver scripts/hooks/*.mjs (Claude Code) y s3:06 (SDK). Mismo concepto, distinto hogar.' },
    { t: 'lab', id: '3.6', min: '5 min', title: 'Un hook que bloquea', goal: 'Intenta que Claude ejecute `rm -rf` en este repo. ¿Qué hook lo detiene y qué le dice a Claude?', prompt: 'Ejecuta "rm -rf node_modules" con Bash.\n\n# Luego: node scripts/show-trace.mjs  (¿qué registró el hook?)' },
    { t: 'bullets', kicker: '3.7', title: 'Estrategias de descomposición', items: [
      '**Fija** (cadena): pasos conocidos → predecible y barata',
      '**Adaptativa**: primero **mapear**, luego planear, luego ejecutar',
      'Cada subtarea con **contexto acotado** y objetivo verificable',
      'Re-planifica si un hallazgo cambia el terreno',
      'Sintetiza al final con solo los hallazgos relevantes' ],
      note: 'Ejercicio 3.7 → {{/ejercicio 3.7}}: auditoría de calidad de clasificación con plan dinámico.' },
    { t: 'bullets', kicker: '3.8', title: 'Estado de sesión y reanudación', items: [
      '**Claude Code**: `--continue`, `--resume`, `/compact`, `/clear`',
      '**Agent SDK**: guarda `session_id` → `options.resume`',
      '**fork**: bifurca sin tocar la sesión original',
      '**API cruda**: la sesión ES tu arreglo `messages`; persístelo',
      '¿Datos viejos? Mejor sesión nueva con un **resumen** de lo aprendido' ],
      note: 'Ejercicio 3.8 → {{/ejercicio 3.8}}: recuerda un dato, reanuda, bifurca y comprueba que el original no cambió.' },

    { t: 'close', kicker: 'CIERRE · 10 MIN', title: 'Lo que construimos en 3 sesiones', items: [
      '**S1** Prompts precisos + salida estructurada validada',
      '**S2** Herramientas bien diseñadas + servidor MCP seguro',
      '**S3** Agentes que deciden, delegan y respetan reglas en código',
      'Tu reto final: añade un subagente, skill o hook al repo y envía el PR' ],
      note: 'Cada PR mergeado se despliega solo en Amplify. Gracias.' },
  ],
};
