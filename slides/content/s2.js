window.DECK = {
  session: 'Sesión 2', title: 'Sesión 2 · Diseño de herramientas e integración MCP',
  slides: [
    { t: 'cover', title: 'Sesión 2 · Diseño de herramientas e integración MCP', sub: 'Workshop Claude Code & IA · 90 minutos' },
    { t: 'bullets', kicker: 'AGENDA · 90 MIN', title: 'Qué vamos a hacer hoy', items: [
      '**0–10** Repaso de la sesión 1 y verificación de setup',
      '**10–35** Bloque A: diseño de herramientas, errores estructurados, `tool_choice`',
      '**35–65** Bloque B: construir y conectar un servidor MCP de solo lectura',
      '**65–85** Bloque C: permisos, herramientas integradas, procedencia, errores multi-agente',
      '**85–90** Cierre y PR' ],
      note: 'Hoy el modelo deja de "hablar" y empieza a "hacer": las herramientas son su interfaz con el mundo.' },
    { t: 'flow', kicker: 'CÓMO AVANZAR', title: 'Retoma tu guía en Claude Code', steps: [['1 · {{/sesion 2}}', 'Agenda de hoy y tu avance (si es tu primera vez: {{/empezar}})'], ['2 · {{/ejercicio X}}', 'Claude explica, ejecuta, interpreta tu salida y te pregunta'], ['3 · Responde y haz el reto', 'Aprendes haciendo; puedes pedirle ayuda en cualquier momento'], ['4 · {{/siguiente}}', 'Marca el ejercicio como hecho y te lleva al próximo']], note: 'Usa {{/sesion N}} para ver la agenda y {{/explica-elementos}} para ver qué piezas de Claude Code intervinieron.' },
    { t: 'flow', kicker: 'REPASO', title: 'La herramienta es un prompt', steps: [['Nombre', 'verbo + objeto'], ['Descripción', 'qué hace, cuándo usarla, cuándo NO'], ['Esquema', 'enums, límites, defaults'], ['Resultado', 'datos o error estructurado']], note: 'El modelo no ve tu código: solo ve estos cuatro elementos.' },

    { t: 'section', n: '2.1', title: 'Diseño de interfaces de herramientas', min: 'Bloque A · 10 min' },
    { t: 'cols', kicker: '2.1', title: 'Misma función, distinto diseño', left: { cls: 'bad', h: 'Ambiguo', code: 'get_data("q")  // "Obtiene datos"\nsearch("q")    // "Busca cosas"' }, right: { cls: 'good', h: 'Claro', items: ['`buscar_solicitudes` → lista resumida', '`obtener_solicitud` → detalle por id', 'Cada descripción dice **cuándo NO** usarla', 'Enums y `pattern` en los parámetros'] }, note: 'Si dos herramientas se parecen, el modelo se confunde. Si se parecen, fusiónalas o separa sus límites.' },
    { t: 'bullets', kicker: '2.1', title: 'Checklist de una buena herramienta', items: [
      'Nombre específico y consistente (`verbo_objeto`)',
      'Descripción: propósito, **entradas esperadas**, **límites** y ejemplos de uso',
      'Parámetros tipados: `enum`, `minimum`, `pattern`, `default`',
      'Resultado compacto: devuelve **lo que el modelo necesita**, no toda la fila',
      'Una herramienta, una responsabilidad' ],
      note: 'Un resultado de 40 campos desperdicia contexto y distrae. Recorta en el servidor.' },
    { t: 'lab', id: '2.1', min: '5 min', title: 'Ambiguas vs. bien diseñadas', goal: 'Mismo pedido con dos juegos de herramientas. Observa qué herramienta elige y con qué argumentos.', cmd: 'npm run s2:01', prompt: 'Ejecuta s2:01. Reescribe la descripción de "search" para que\nsea imposible confundirla con "get_data", sin cambiar su\nfunción.' },

    { t: 'section', n: '2.2', title: 'Respuestas de error estructuradas', min: 'Bloque A · 10 min' },
    { t: 'table', kicker: '2.2', title: 'Un error útil dice qué hacer', head: ['errorCategory', '¿Reintentable?', 'Acción esperada'], rows: [['transient', '✅ Sí', 'Reintentar con espera (máx. 3)'], ['validation', '❌ No (corregir)', 'Arreglar el argumento y reenviar'], ['not_found', '❌ No', 'No insistir; pedir un id válido'], ['permission', '❌ No', 'Escalar a una persona']], note: 'Marca `is_error: true` en el `tool_result`: el modelo debe saber que NO es un dato válido.' },
    { t: 'lab', id: '2.2', min: '5 min', title: 'Cuatro fallas, cuatro respuestas', goal: 'Observa cómo cambia el comportamiento del agente según la categoría del error.', cmd: 'npm run s2:02 -- SOL-500\nnpm run s2:02 -- SOL-404\nnpm run s2:02 -- SOL-403', prompt: 'Cambia el error de SOL-403 a solo "Error" (sin categoría ni\nhint). ¿Cómo cambia el comportamiento del agente?' },

    { t: 'section', n: '2.3', title: 'Distribución de herramientas y tool_choice', min: 'Bloque A · 8 min' },
    { t: 'table', kicker: '2.3', title: 'Controlar la selección', head: ['tool_choice', 'Efecto', 'Úsalo para'], rows: [['`auto`', 'El modelo decide (puede no usar ninguna)', 'Conversación normal'], ['`any`', 'Debe usar alguna, él elige', 'Garantizar acción estructurada'], ['`tool` + nombre', 'Debe usar esa exacta', 'Extracción / salida estructurada'], ['`none`', 'Prohibido usar herramientas', 'Pasos de solo redacción']], note: 'Distribución: 4–5 herramientas por agente. Con 18, la selección se degrada.' },
    { t: 'lab', id: '2.3', min: '4 min', title: 'Los 4 modos', goal: 'Misma pregunta, cuatro valores de tool_choice. Compara qué herramienta se invoca.', cmd: 'npm run s2:03' },

    { t: 'section', n: '2.4', title: 'Servidor MCP de solo lectura', min: 'Bloque B · 25 min' },
    { t: 'bullets', kicker: '2.4', title: 'MCP en una diapositiva', items: [
      '**Model Context Protocol**: estándar abierto para conectar modelos a datos y herramientas',
      'Un servidor expone **tools** (acciones), **resources** (contexto) y **prompts**',
      'Transporte: `stdio` (local) o HTTP (remoto)',
      'Escribes el servidor **una vez** y funciona con Claude Code, el SDK y otros clientes' ],
      note: 'Analogía: MCP es el "USB-C" de las integraciones con IA.' },
    { t: 'flow', kicker: '2.4', title: 'Solo lectura en 3 capas', steps: [['1 · BD', 'Abierta con `readOnly: true`'], ['2 · API', 'Consultas acotadas, **no** SQL libre'], ['3 · Límites', '`LIMIT` forzado en el servidor']], note: 'Nunca confíes en que el modelo "se portará bien". El control está en el servidor.' },
    { t: 'code', kicker: '2.4', title: 'Declarar una herramienta MCP', code: "server.registerTool('buscar_solicitudes', {\n  description: 'Lista solicitudes... Para el texto completo\n                usa obtener_solicitud.',\n  inputSchema: {\n    urgencia: z.enum(['alta','media','baja']).optional(),\n    limite:   z.number().int().min(1).max(50).default(20),\n  },\n  annotations: { readOnlyHint: true },\n}, async (args) => ok(consulta(args)));", note: 'En stdio nunca uses `console.log`: corrompe el protocolo. Logs a `stderr`.' },
    { t: 'lab', id: '2.4a', min: '7 min', title: 'Probar el servidor SIN modelo', goal: 'Un cliente MCP de 20 líneas lista herramientas, las llama y prueba una inyección SQL. No necesita API key.', cmd: 'npm run s2:04', prompt: 'Lee mcp/solicitudes-server.mjs. ¿Qué pasaría si estadisticas\naceptara un string libre en vez de un enum? Demuéstralo.' },
    { t: 'lab', id: '2.4b', min: '10 min', title: 'Conéctalo a Claude Code', goal: 'El repo ya trae .mcp.json. Abre Claude Code y consulta la BD con lenguaje natural. Revisa /mcp.', cmd: 'claude\n> /mcp', prompt: '¿Cuántas solicitudes de urgencia alta hay por categoría?\nMuéstrame el texto completo de la más antigua.' },
    { t: 'lab', id: '2.4c', min: '8 min', title: 'Extiende el servidor', goal: 'Añade una herramienta nueva de SOLO LECTURA (p. ej. solicitudes_por_canal) y pruébala desde Claude Code.', prompt: 'Añade a mcp/solicitudes-server.mjs una herramienta\n"solicitudes_por_canal" de solo lectura, con descripción que\nindique cuándo usarla y cuándo no. Pruébala con s2:04.' },

    { t: 'section', n: '2.5', title: 'Permisos y control administrativo de MCP', min: 'Bloque C · 7 min' },
    { t: 'table', kicker: '2.5', title: 'Alcances de un servidor MCP', head: ['Alcance', 'Archivo', 'Quién lo ve'], rows: [['local', '`~/.claude.json` (por proyecto)', 'Solo tú, solo este proyecto'], ['project', '`.mcp.json` (en el repo)', 'Todo el equipo (pide aprobación)'], ['user', '`~/.claude.json` (global)', 'Tú, en todos tus proyectos']], note: '`claude mcp add --scope project …` · secretos con `${VAR}`, nunca escritos en `.mcp.json`.' },
    { t: 'bullets', kicker: '2.5', title: 'Modelo de permisos', items: [
      '`permissions.allow` / `deny` en `.claude/settings.json`',
      'Por servidor completo: `mcp__solicitudes__*` o por herramienta',
      '**deny gana** sobre allow',
      'Administración centralizada: configuración gestionada, lista blanca/negra de servidores MCP',
      'Principio de mínimo privilegio: un servidor de BD de **solo lectura** no necesita permisos de escritura' ],
      note: 'Ejercicio 2.5 → {{/ejercicio 2.5}}. Mira .claude/settings.json: permite npm run validate y bloquea rm -rf y leer .env.' },

    { t: 'section', n: '2.6', title: 'Herramientas integradas, procedencia y errores', min: 'Bloque C · 13 min' },
    { t: 'cols', kicker: '2.6', title: 'Búsqueda web y ejecución de código', left: { h: 'web_search', items: ['Ejecutada por Anthropic', 'Devuelve **citas con URL**', 'Limita con `max_uses`', 'Para datos que cambian'] }, right: { h: 'code_execution', items: ['Sandbox aislado', 'El modelo **computa**, no estima', 'Ideal: estadística, tablas, gráficas', 'Resultado verificable'] }, note: 'Ejercicio 2.6 → escribe {{/ejercicio 2.6}} (requiere acceso a esas herramientas en tu cuenta). Luego {{/siguiente}}.' },
    { t: 'bullets', kicker: '2.7', title: 'Procedencia y síntesis multi-fuente', items: [
      'Cada afirmación lleva **fuente + fecha**',
      'Dos fuentes difieren → **no promediar ni elegir en silencio**',
      'Reporta el conflicto y su posible explicación (fechas, definiciones)',
      'Los datos recientes tienen precedencia **solo** si hablan de lo mismo' ],
      note: 'Ejercicio 2.7 → {{/ejercicio 2.7}}: plantilla con F1, F2 y F3. Cambia las fechas y mira qué ocurre.' },
    { t: 'cols', kicker: '2.8', title: 'Propagación de errores en multi-agente', left: { cls: 'bad', h: 'Anti-patrones', items: ['Silenciar: fallo → lista vacía ("no hay resultados")', 'Abortar todo por un subagente caído'] }, right: { cls: 'good', h: 'Recomendado', items: ['Error **estructurado**: qué se intentó', 'Resultado parcial + alternativas', 'El coordinador declara **brechas de cobertura**'] }, note: 'Ejercicio 2.8 → {{/ejercicio 2.8}}: compara las 3 políticas con el mismo fallo simulado.' },
    { t: 'close', kicker: 'CIERRE · 5 MIN', title: 'Qué te llevas', items: [
      'Herramientas bien diseñadas = menos errores del agente',
      'Errores estructurados convierten fallas en decisiones',
      'MCP: un servidor, muchos clientes; el control va en el servidor',
      'Tu PR de hoy: añade tu herramienta MCP o mejora una descripción' ],
      note: 'Próxima sesión: arquitectura agéntica y orquestación.' },
  ],
};
