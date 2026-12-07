// Ejercicio 3.7 — Estrategias de descomposición de tareas
// FIJA (prompt chaining): pasos conocidos de antemano → predecible, barata, fácil de probar.
// ADAPTATIVA: el plan depende de lo que se descubre → primero MAPEA y prioriza, luego ejecuta subtareas y re-planifica.
import { client, MODEL, toolUseOf, title, dump } from '../../shared/client.mjs';
import { runAgent } from './lib.mjs';

const planTool = {
  name: 'publicar_plan',
  description: 'Publica el plan como lista ordenada de subtareas independientes y acotadas.',
  input_schema: {
    type: 'object',
    properties: {
      subtareas: {
        type: 'array', minItems: 2, maxItems: 5,
        items: { type: 'object', properties: { titulo: { type: 'string' }, objetivo: { type: 'string' }, prioridad: { type: 'integer', minimum: 1, maximum: 3 } }, required: ['titulo', 'objetivo', 'prioridad'] },
      },
    },
    required: ['subtareas'],
  },
};

const objetivo = process.argv[2] ?? 'Audita la calidad de la clasificación de solicitudes y propón mejoras al proceso.';

// Paso 1 — MAPEAR: exploración barata para entender el terreno ANTES de planear
title('1) Mapeo inicial');
const mapa = await runAgent({ system: 'Explora brevemente los datos (estadísticas y una muestra). Resume el terreno en 5 líneas.', prompt: objetivo, name: 'explorador', maxTurns: 5 });
console.log(mapa.text);

// Paso 2 — PLANEAR a partir del mapa
title('2) Plan adaptativo');
const p = await client.messages.create({
  model: MODEL, max_tokens: 4096, tools: [planTool], tool_choice: { type: 'tool', name: 'publicar_plan' },
  messages: [{ role: 'user', content: `Objetivo: ${objetivo}\n\nLo que sabemos del terreno:\n${mapa.text}\n\nDescompón en subtareas.` }],
});
const { subtareas } = toolUseOf(p).input;
dump('subtareas', subtareas);

// Paso 3 — EJECUTAR cada subtarea con CONTEXTO ACOTADO (solo lo necesario), por prioridad
title('3) Ejecución');
const hallazgos = [];
for (const st of subtareas.sort((a, b) => a.prioridad - b.prioridad)) {
  const r = await runAgent({ system: 'Ejecuta SOLO esta subtarea. Entrega ≤4 líneas.', prompt: `${st.titulo}: ${st.objetivo}`, name: st.titulo.slice(0, 18), maxTurns: 6, log: false });
  hallazgos.push({ subtarea: st.titulo, resultado: r.text });
  console.log(`✔ ${st.titulo}`);
}

// Paso 4 — SINTETIZAR
title('4) Informe final');
const f = await client.messages.create({ model: MODEL, max_tokens: 4096, messages: [{ role: 'user', content: `Objetivo: ${objetivo}\nHallazgos:\n${JSON.stringify(hallazgos, null, 2)}\n\nRedacta el informe ejecutivo (máx. 10 líneas).` }] });
console.log(f.content[0].text);
