// Ejercicio 3.3 — Patrones de orquestación multi-agente: cadena, paralelo y supervisor
import { client, MODEL, FAST_MODEL, textOf, title, solicitudes } from '../../shared/client.mjs';
import { runAgent, TOOLS, HANDLERS } from './lib.mjs';

const ask = async (system, content, model = FAST_MODEL) =>
  textOf(await client.messages.create({ model, max_tokens: 4096, system, messages: [{ role: 'user', content }] }));
const data = solicitudes().slice(0, 6);

// ── 1) CADENA (prompt chaining): la salida de un paso es la entrada del siguiente. Determinista y fácil de depurar.
title('1) CADENA: resumir → priorizar → redactar respuesta');
const resumen = await ask('Resume cada solicitud en una línea con su ID.', data.map((s) => `${s.id}: ${s.texto}`).join('\n'));
const prioridad = await ask('Ordena por urgencia real y justifica en una frase.', resumen);
const respuesta = await ask('Redacta un mensaje corto para el director con las 3 acciones inmediatas.', prioridad, MODEL);
console.log(respuesta);

// ── 2) PARALELO: tareas independientes con Promise.all. Latencia = la del paso más lento.
title('2) PARALELO: 3 especialistas sobre los mismos datos');
const texto = data.map((s) => `${s.id}: ${s.texto}`).join('\n');
const [riesgos, tono, procesos] = await Promise.all([
  ask('Identifica riesgos legales o económicos para el ciudadano.', texto),
  ask('Evalúa el nivel de enojo/frustración por solicitud.', texto),
  ask('Detecta cuellos de botella de proceso mencionados.', texto),
]);
console.log({ riesgos: riesgos.slice(0, 200) + '…', tono: tono.slice(0, 200) + '…', procesos: procesos.slice(0, 200) + '…' });

// ── 3) SUPERVISOR: un agente con herramientas DECIDE dinámicamente qué hacer (ver 3.4 para delegar a subagentes).
title('3) SUPERVISOR: decide por sí mismo qué consultar');
const sup = await runAgent({
  system: 'Eres supervisor. Decide qué herramientas usar y en qué orden. Entrega un diagnóstico de 5 líneas.',
  prompt: '¿Dónde se concentra la carga de trabajo y qué caso requiere atención inmediata?',
  tools: TOOLS, handlers: HANDLERS, name: 'supervisor',
});
console.log(sup.text);

console.log(`
📌 ¿Cuál elegir?  Cadena = pasos conocidos y ordenados · Paralelo = pasos independientes · Supervisor = el camino depende de lo que se descubra.
   Empieza por lo más simple que funcione.`);
