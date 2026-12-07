window.DECK = {
  session: 'Sesión 1', title: 'Sesión 1 · Prompt engineering y salida estructurada',
  slides: [
    { t: 'cover', title: 'Sesión 1 · Prompt engineering y salida estructurada', sub: 'Workshop Claude Code & IA · 90 minutos' },
    { t: 'bullets', kicker: 'AGENDA · 90 MIN', title: 'Qué vamos a hacer hoy', items: [
      '**0–10** Setup: clonar, `npm install`, API key, abrir Claude Code',
      '**10–35** Bloque A: system prompts, few-shot, esquemas de herramientas',
      '**35–60** Bloque B: validación y reintentos, lotes, revisión multi-pasada',
      '**60–80** Bloque C: skills y comandos, refinamiento, escalamiento, confianza',
      '**80–90** Tu PR: aparece en el muro del sitio' ],
      note: 'Formato: 25% explicación · 75% manos en el teclado' },
    { t: 'section', n: '0', title: 'Setup', min: '10 min · todos con el repo funcionando' },
    { t: 'code', kicker: 'SETUP', title: 'Del fork al primer ejercicio', code: '# 1. Fork en GitHub y clonar\ngit clone https://github.com/<tu-usuario>/workshop-claude-code-ia.git\ncd workshop-claude-code-ia\nnpm install\n\n# 2. API key (solo en tu terminal, nunca en el repo)\n$env:ANTHROPIC_API_KEY = "sk-ant-..."\n\n# 3. Primer ejercicio\nnpm run s1:01', note: 'Luego abre `claude` y escribe {{/empezar}}: te da la bienvenida, revisa tu entorno y te guía ejercicio por ejercicio.' },
    { t: 'bullets', kicker: 'ANTES DE EMPEZAR', title: 'Claude Code en 60 segundos', items: [
      '**CLAUDE.md** — memoria del proyecto que se carga siempre',
      '**Slash commands** — prompts reutilizables: `/nuevo-participante`',
      '**Skills** — capacidades que Claude invoca solo cuando encajan',
      '**Subagentes** — contexto limpio para tareas específicas',
      '**Hooks** — código que se ejecuta en eventos del ciclo de vida',
      '**MCP** — conecta Claude a datos y sistemas externos' ],
      note: 'Durante el taller: tras cada prompt, pregunta {{/explica-elementos}} y mira qué intervino.' },
    { t: 'flow', kicker: 'CÓMO AVANZAR', title: 'Tu guía: todo desde Claude Code', steps: [['1 · {{/empezar}}', 'Revisa tu entorno y te ayuda a instalar lo que falte'], ['2 · {{/ejercicio X}}', 'Claude explica, ejecuta, interpreta tu salida y te pregunta'], ['3 · Responde y haz el reto', 'Aprendes haciendo; puedes pedirle ayuda en cualquier momento'], ['4 · {{/siguiente}}', 'Marca el ejercicio como hecho y te lleva al próximo']], note: 'Usa {{/sesion N}} para ver la agenda y {{/explica-elementos}} para ver qué piezas de Claude Code intervinieron.' },

    { t: 'section', n: '1.1', title: 'System prompts con criterios explícitos', min: 'Bloque A · 8 min' },
    { t: 'cols', kicker: '1.1', title: 'Vago vs. explícito', left: { cls: 'bad', h: 'Vago', code: 'Eres un asistente que clasifica\nsolicitudes. Sé preciso.' }, right: { cls: 'good', h: 'Explícito', items: ['Categorías **definidas** una a una', 'Reglas de **desempate**', 'Qué hacer en el borde', 'Formato de salida exacto'] }, note: '"Sé preciso" no es un criterio. Los criterios se pueden verificar.' },
    { t: 'lab', id: '1.1', min: '5 min', title: 'System prompt con criterios', goal: 'Compara un system prompt vago con uno explícito sobre una solicitud ambigua (SOL-009: consulta enojada, ¿queja o consulta?).', cmd: 'npm run s1:01\nnpm run s1:01 -- SOL-012', prompt: 'Lee sessions/01-prompt-engineering/01-system-prompt.mjs y\nexplícame qué regla del system prompt explícito resuelve\nel caso SOL-009. ¿Qué regla añadirías tú?' },

    { t: 'section', n: '1.2', title: 'Few-shot prompting', min: 'Bloque A · 7 min' },
    { t: 'bullets', kicker: '1.2', title: 'Cuándo los ejemplos superan a las instrucciones', items: [
      'Formato o tono **difíciles de describir** con palabras',
      'Casos borde donde las reglas son contradictorias',
      'Usa de 3 a 6 ejemplos, **variados** (incluye el caso incómodo)',
      'Ejemplos como turnos `user` / `assistant` reales',
      'Mide: ¿mejoró el conjunto de evaluación o solo el ejemplo que miraste?' ],
      note: 'Más ejemplos ≠ mejor. Ejemplos repetitivos sesgan hacia una sola forma de responder.' },
    { t: 'lab', id: '1.2', min: '5 min', title: 'Zero-shot vs few-shot', goal: 'Mide la precisión sobre las 12 solicitudes con y sin ejemplos. Luego agrega UN ejemplo que arregle el caso que más falla.', cmd: 'npm run s1:02', prompt: 'Ejecuta npm run s1:02, identifica qué solicitudes fallan en\nzero-shot y propón un ejemplo nuevo para EXAMPLES que corrija\nel patrón (no el caso puntual).' },

    { t: 'section', n: '1.3', title: 'Salida estructurada con esquemas de herramientas', min: 'Bloque A · 8 min' },
    { t: 'flow', kicker: '1.3', title: 'La herramienta como contrato de salida', steps: [['1 · Define', 'Una "herramienta" cuyo `input_schema` es el JSON que quieres'], ['2 · Fuerza', '`tool_choice: {type:"tool", name:…}`'], ['3 · Lee', 'El `input` del `tool_use` ya es JSON válido']], note: 'No ejecutas la herramienta: solo recoges lo que el modelo puso en `input`. Si tu modelo no admite el forzado, usa `auto` + instrucción explícita.' },
    { t: 'code', kicker: '1.3', title: 'Esquemas que evitan alucinar', code: '// Campo opcional + nullable: el modelo puede decir "no hay dato"\nperiodo_laborado: { type: ["object","null"], ... }\n\n// enum cerrado + "otro" con detalle\ncategoria: { enum: [...CATEGORIAS] }\ncategoria_detalle: { type: ["string","null"] }\n\n// required solo lo que SIEMPRE existe\nrequired: ["categoria","urgencia","resumen"]', note: 'Si un campo es obligatorio pero el dato no existe, el modelo lo inventará.' },
    { t: 'lab', id: '1.3', min: '5 min', title: 'Estructurado con tool_choice', goal: 'Observa el JSON producido para SOL-001 y SOL-012 (con 2 peticiones). Agrega un campo nuevo al esquema.', cmd: 'npm run s1:03', prompt: 'Agrega a registrar_solicitud el campo "dependencia" (string o\nnull) que capture la entidad mencionada. Ejecuta s1:03 y dime\nsi inventa valores cuando el texto no la menciona.' },

    { t: 'section', n: '1.4', title: 'Validación, reintentos y retroalimentación', min: 'Bloque B · 10 min' },
    { t: 'cols', kicker: '1.4', title: 'Sintaxis ≠ semántica', left: { h: 'El esquema atrapa', items: ['JSON mal formado', 'Enum fuera de rango', 'Campos faltantes', 'Tipos equivocados'] }, right: { h: 'El esquema NO atrapa', items: ['Fecha inicio > fecha fin', '"otro" sin detalle', 'Totales que no suman', 'Dato que contradice el texto'] }, note: 'Valida en código. Cuando falla, devuelve el error concreto al modelo.' },
    { t: 'flow', kicker: '1.4', title: 'El bucle de reintento', steps: [['Generar', 'El modelo llama la herramienta'], ['Validar', 'zod + reglas de negocio'], ['Si falla', '`tool_result` con `is_error:true` y el motivo exacto'], ['Reintentar', 'Máx. 3; luego escalar a humano']], note: 'Los reintentos NO arreglan información ausente: ahí el campo debe ser nullable.' },
    { t: 'lab', id: '1.4', min: '6 min', title: 'Validación y reintento', goal: 'El texto trae fechas invertidas (2022 → 2018). Mira cómo el modelo se corrige a sí mismo con el error de validación.', cmd: 'npm run s1:04', prompt: 'Añade a Schema una regla semántica nueva: la urgencia "alta"\nno puede ir con categoría "constancia_laboral" sin un motivo\nen el resumen. Corre s1:04 y muestra el mensaje de error\nque recibe el modelo.' },

    { t: 'section', n: '1.5', title: 'Procesamiento por lotes', min: 'Bloque B · 5 min' },
    { t: 'table', kicker: '1.5', title: 'Message Batches API: ¿cuándo usarla?', head: ['', 'Síncrona', 'Batch'], rows: [['Costo', 'Precio normal', '~50% menos'], ['Latencia', 'Segundos', 'Hasta 24 h'], ['Tools multi-turno', '✅ Sí', '❌ No (una sola pasada)'], ['Ideal para', 'Interactivo, bloqueante', 'Reportes nocturnos, evaluaciones, back-catalog'], ['Correlación', 'Respuesta directa', '`custom_id` obligatorio']], note: 'Pre-merge check que bloquea a un dev → síncrona. Auditoría semanal → batch.' },
    { t: 'lab', id: '1.5', min: '3 min', title: 'Batch en modo dry-run', goal: 'Mira la forma de una petición de lote sin consumir nada (--dry). Si hay presupuesto, envíalo de verdad.', cmd: 'npm run s1:05 -- --dry', prompt: 'Explícame cómo reintentar SOLO los custom_id que fallaron\nen un lote, y por qué no reenvío el lote completo.' },

    { t: 'section', n: '1.6', title: 'Revisión multi-instancia y multi-pasada', min: 'Bloque B · 10 min' },
    { t: 'bullets', kicker: '1.6', title: 'El modelo se confirma a sí mismo', items: [
      'Revisar en la **misma conversación** → sesgo de confirmación',
      '**Instancia independiente**: ve resultado, no el razonamiento',
      '**Multi-pasada**: 1 pasada por elemento + 1 pasada de integración',
      ['Por elemento: contexto pequeño y enfocado', 'Integración: duplicados y patrones entre elementos'],
      'En Claude Code: el subagente **`revisor-independiente`**' ],
      note: 'Una pasada gigante con 50 archivos diluye la atención. Divide y luego integra.' },
    { t: 'lab', id: '1.6', min: '7 min', title: 'Tres pasadas', goal: 'Clasifica en paralelo, audita con un revisor independiente y detecta duplicados entre solicitudes.', cmd: 'npm run s1:06', prompt: 'Usa el subagente revisor-independiente para revisar el diff\nactual. ¿Qué observó que yo, que escribí el cambio, no vi?' },

    { t: 'section', n: '1.7', title: 'Skills y comandos personalizados', min: 'Bloque C · 8 min' },
    { t: 'table', kicker: '1.7', title: 'Comando vs. Skill vs. CLAUDE.md', head: ['', 'Quién lo activa', 'Para qué'], rows: [['CLAUDE.md', 'Siempre cargado', 'Reglas y contexto permanentes'], ['Slash command', 'Tú: `/nombre`', 'Flujos que tú decides ejecutar'], ['Skill', 'Claude, por la descripción', 'Capacidad que se aplica sola cuando encaja'], ['Subagente', 'Claude o tú', 'Tarea aislada con contexto limpio']], note: 'La `description` de una skill es lo que decide si Claude la usa. Es su "prompt de enrutamiento".' },
    { t: 'code', kicker: '1.7', title: 'Anatomía de una skill', code: '.claude/skills/clasificar-solicitud/SKILL.md\n---\nname: clasificar-solicitud\ndescription: Clasifica una solicitud ciudadana ... Úsalo cuando\n  el usuario pegue el texto de una solicitud o queja.\n---\n# Instrucciones, criterios y formato de salida...', note: 'Prueba: pega el texto de SOL-009 en Claude Code sin decir "usa la skill". ¿Se activa?' },
    { t: 'lab', id: '1.7', min: '8 min', title: 'Crea tu propio comando', goal: 'Crea .claude/commands/<tu-comando>.md con argumentos ($1) y úsalo. Luego pega una solicitud para activar la skill.', prompt: '/nuevo-participante <tu-usuario> "Tu rol"\n\n# Luego, sin mencionar la skill:\nClasifica esto: "Llevo 3 meses sin cobrar y tengo hijos"' },

    { t: 'section', n: '1.8', title: 'Refinamiento, escalamiento y confianza', min: 'Bloque C · 12 min' },
    { t: 'bullets', kicker: '1.8', title: 'Técnicas de refinamiento iterativo', items: [
      '**Ejemplos entrada/salida**: muestra 2–3 transformaciones concretas',
      '**Primero las pruebas**: escribe casos de prueba y itera hasta que pasen',
      '**Entrevista**: pide que Claude te pregunte antes de construir',
      '**Un cambio a la vez**: si cambias 3 cosas no sabes cuál funcionó' ],
      note: 'Cuando la tarea es ambigua, pedir preguntas es más barato que corregir una solución equivocada.' },
    { t: 'bullets', kicker: '1.8', title: 'Escalamiento y resolución de ambigüedad', items: [
      'Escala a humano cuando: **política poco clara**, el cliente lo pide, o no hay progreso',
      'Ante varias coincidencias: **pide un identificador**, no adivines',
      'El enojo del usuario **no** es criterio de escalamiento por sí solo',
      'Registra el motivo del escalamiento: es dato de calibración' ],
      note: 'Regla de oro: si una acción es irreversible o ambigua, pregunta antes de ejecutarla.' },
    { t: 'bullets', kicker: '1.8', title: 'Revisión humana y calibración de confianza', items: [
      'La confianza declarada **no es una probabilidad**',
      'Calibra con datos etiquetados: precisión real por tramo',
      'Enruta: ambigua o confianza < umbral → **persona**',
      'Muestrea lo "automático" para seguir midiendo (muestreo estratificado)' ],
      note: 'Un 95% de precisión global puede esconder un 60% en una categoría rara.' },
    { t: 'lab', id: '1.8', min: '8 min', title: 'Calibra y enruta', goal: 'Mira la precisión real por tramo de confianza y mueve el umbral. ¿Cuántos casos van a revisión humana?', cmd: 'npm run s1:07', prompt: 'Corre s1:07. Si el umbral es 0.85, ¿qué porcentaje va a\nrevisión humana y qué precisión tiene lo automático?\nPropón un umbral y justifícalo con los números.' },

    { t: 'close', kicker: 'CIERRE · 10 MIN', title: 'Tu entregable: aparece en el muro', items: [
      '`/nuevo-participante <usuario>` → tu ficha JSON validada por hook',
      '`git switch -c participante/<usuario>` → commit → push → **Pull Request**',
      'El CI valida; al hacer merge, **Amplify** publica el sitio',
      'Pendiente opcional: instala la GitHub App y prueba `@claude` en tu PR' ],
      note: 'Próxima sesión: diseño de herramientas e integración MCP.' },
  ],
};
