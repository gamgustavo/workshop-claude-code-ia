// Ejercicio 2.3 — Distribución de herramientas y control de selección (tool_choice)
// 1) tool_choice controla CUÁNDO y CUÁL.  2) Menos herramientas por agente = mejor selección.
import { client, MODEL, title, dump } from '../../shared/client.mjs';

// Aquí queremos VER qué modo admite cada modelo: sin el reintento automático de client.mjs.
process.env.TOOL_CHOICE_FALLBACK = 'off';

const t = (name, description, props = {}) => ({ name, description, input_schema: { type: 'object', properties: props } });
const tools = [
  t('buscar_solicitudes', 'Busca solicitudes por filtros.', { categoria: { type: 'string' } }),
  t('obtener_solicitud', 'Lee una solicitud por id.', { id: { type: 'string' } }),
  t('estadisticas', 'Conteos agregados por categoría.'),
];
const msg = [{ role: 'user', content: '¿Cuántas solicitudes de licencia hay?' }];

const casos = [
  ['auto  (el modelo decide; puede responder sin herramienta)', { type: 'auto' }],
  ['any   (DEBE usar alguna herramienta, él elige cuál)', { type: 'any' }],
  ['tool  (DEBE usar esta herramienta exacta)', { type: 'tool', name: 'estadisticas' }],
  ['none  (prohibido usar herramientas)', { type: 'none' }],
];
for (const [label, tool_choice] of casos) {
  title(label);
  let r;
  try { r = await client.messages.create({ model: MODEL, max_tokens: 4096, tools, tool_choice, messages: msg }); }
  catch (e) { console.log(`⚠️  ${MODEL} no admite este modo (${e.message.slice(0, 80)}…)
   Pruébalo con un modelo que sí: $env:MODEL="claude-haiku-5-5"; npm run s2:03`); continue; }
  for (const b of r.content) {
    if (b.type === 'tool_use') dump(`🔧 ${b.name}`, b.input);
    else if (b.type === 'text') console.log('💬', b.text.slice(0, 160));
    // otros bloques (p. ej. 'thinking') no se muestran
  }
  if (!r.content.some((b) => b.type === 'tool_use' || b.type === 'text')) console.log('(sin herramienta ni texto)');
}

// Distribución: un agente "analista" recibe SOLO lo que necesita (3-5 herramientas máx.)
title('Distribución por rol');
const ROLES = {
  triage: ['buscar_solicitudes', 'obtener_solicitud'],
  analista: ['estadisticas'],
};
dump('roles', ROLES);
console.log('📌 Un agente con 18 herramientas elige peor que tres agentes con 6. Y las herramientas peligrosas (escritura) solo al rol que las necesita.');
