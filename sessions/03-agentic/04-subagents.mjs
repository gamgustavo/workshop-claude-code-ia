// Ejercicio 3.4 — Invocación de subagentes y paso de contexto
// Un subagente NO hereda la conversación del padre: arranca con contexto vacío.
// Todo lo que necesite debe ir EXPLÍCITO en el prompt que le pasa el coordinador.
// Para paralelismo: el coordinador emite VARIOS tool_use en un mismo turno y tú los ejecutas con Promise.all.
import { title } from '../../shared/client.mjs';
import { runAgent, TOOLS, HANDLERS } from './lib.mjs';

const SUBAGENTES = {
  analista_urgencias: {
    system: 'Analizas solo urgencias. Devuelve ≤5 líneas con IDs.',
    tools: TOOLS.filter((t) => ['buscar_solicitudes', 'obtener_solicitud'].includes(t.name)), // principio de mínimo privilegio
  },
  analista_volumen: {
    system: 'Analizas solo volumen/estadísticas. Devuelve ≤5 líneas.',
    tools: TOOLS.filter((t) => t.name === 'estadisticas'),
  },
};

// La "herramienta" del coordinador para delegar
const delegar = {
  name: 'delegar_subagente',
  description: 'Delega una tarea a un subagente especializado. El subagente NO ve esta conversación: incluye en "contexto" todo dato que necesite.',
  input_schema: {
    type: 'object',
    properties: {
      subagente: { type: 'string', enum: Object.keys(SUBAGENTES) },
      tarea: { type: 'string', description: 'Qué debe hacer, concreto y acotado' },
      contexto: { type: 'string', description: 'Hechos relevantes que ya conocemos (IDs, restricciones, formato esperado)' },
    },
    required: ['subagente', 'tarea', 'contexto'],
  },
};

const handlers = {
  delegar_subagente: async ({ subagente, tarea, contexto }) => {
    const s = SUBAGENTES[subagente];
    console.log(`  ↳ delegando a ${subagente}`);
    const r = await runAgent({
      system: s.system, tools: s.tools, handlers: HANDLERS, name: subagente, maxTurns: 6,
      prompt: `${tarea}\n\nContexto proporcionado por el coordinador:\n${contexto}`, // ← paso de contexto explícito
    });
    return { subagente, resultado: r.text, anormal: r.abnormal ?? null };
  },
};

title('Coordinador con subagentes');
const r = await runAgent({
  system: 'Eres coordinador. Para preguntas amplias, delega en los subagentes ADECUADOS (en paralelo cuando sean independientes) y sintetiza. Nunca respondas con datos que no vengan de ellos.',
  prompt: 'Quiero un panorama: qué tan urgente es la carga actual y cómo se distribuye por categoría.',
  tools: [delegar], handlers, name: 'coordinador',
});
title('Síntesis');
console.log(r.text);
console.log('\n👉 Observa en el log: ¿delegó a los dos en el MISMO turno (paralelo) o uno tras otro?');
