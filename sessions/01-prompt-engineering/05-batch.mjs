// Ejercicio 1.5 — Procesamiento por lotes (Message Batches API)
// Cuándo: trabajo NO urgente y masivo (reportes nocturnos, evaluaciones, back-catalog).
// Beneficio: ~50% menos costo. Costo: hasta 24 h de latencia, sin garantía de orden, SIN bucles multi-turno con herramientas.
// Regla de oro: usa custom_id para correlacionar resultados con entradas.
//
//   npm run s1:05 -- --dry     → solo muestra las peticiones, no consume nada
//   npm run s1:05              → envía el lote y espera
import { client, FAST_MODEL, solicitudes, title, dump, CATEGORIAS } from '../../shared/client.mjs';
import { registrarSolicitud } from './03-structured-output.mjs';

const requests = solicitudes().map((s) => ({
  custom_id: s.id,
  params: {
    model: FAST_MODEL,
    max_tokens: 4096,
    thinking: { type: 'disabled' },
    tools: [registrarSolicitud],
    tool_choice: { type: 'tool', name: 'registrar_solicitud' },
    messages: [{ role: 'user', content: `Clasifica y registra:\n\n${s.texto}` }],
  },
}));

if (process.argv.includes('--dry')) {
  title(`Lote de ${requests.length} peticiones (dry-run)`);
  dump('primera petición', requests[0]);
  process.exit(0);
}

let batch = await client.messages.batches.create({ requests });
title(`Lote ${batch.id} creado`);

while (batch.processing_status !== 'ended') {
  await new Promise((r) => setTimeout(r, 15_000));
  batch = await client.messages.batches.retrieve(batch.id);
  console.log('estado:', batch.processing_status, batch.request_counts);
}

const gold = Object.fromEntries(solicitudes().map((s) => [s.id, s.categoria]));
const fallidos = [];
for await (const item of await client.messages.batches.results(batch.id)) {
  if (item.result.type !== 'succeeded') { fallidos.push(item.custom_id); continue; }
  const tu = item.result.message.content.find((b) => b.type === 'tool_use');
  console.log(item.custom_id, tu.input.categoria, tu.input.categoria === gold[item.custom_id] ? '✅' : '❌');
}
// Estrategia de fallos: re-enviar SOLO los custom_id fallidos (en otro lote), no todo el lote.
if (fallidos.length) console.log('Reintentar en nuevo lote →', fallidos);
void CATEGORIAS;
