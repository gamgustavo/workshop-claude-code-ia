// Biblioteca mínima de la sesión 3: un bucle agéntico + herramientas sobre SQLite.
import { DatabaseSync } from 'node:sqlite';
import { client, MODEL, textOf } from '../../shared/client.mjs';
import { ensureDb } from '../../shared/seed-db.mjs';

const db = new DatabaseSync(ensureDb(), { readOnly: true });

export const TOOLS = [
  {
    name: 'buscar_solicitudes',
    description: 'Lista solicitudes (id, categoria, urgencia, fecha, extracto). Filtros opcionales.',
    input_schema: { type: 'object', properties: { categoria: { type: 'string' }, urgencia: { type: 'string', enum: ['alta', 'media', 'baja'] } } },
  },
  {
    name: 'obtener_solicitud',
    description: 'Devuelve una solicitud completa por id exacto (SOL-<n>).',
    input_schema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
  },
  { name: 'estadisticas', description: 'Conteo de solicitudes por categoría.', input_schema: { type: 'object', properties: {} } },
];

export const HANDLERS = {
  buscar_solicitudes: ({ categoria, urgencia }) => {
    const w = [], a = [];
    if (categoria) { w.push('categoria=?'); a.push(categoria); }
    if (urgencia) { w.push('urgencia=?'); a.push(urgencia); }
    return db.prepare(`SELECT id,categoria,urgencia,fecha,substr(texto,1,90) extracto FROM solicitudes ${w.length ? 'WHERE ' + w.join(' AND ') : ''} LIMIT 20`).all(...a);
  },
  obtener_solicitud: ({ id }) => db.prepare('SELECT * FROM solicitudes WHERE id=?').get(id) ?? { error: `No existe ${id}` },
  estadisticas: () => db.prepare('SELECT categoria, COUNT(*) total FROM solicitudes GROUP BY categoria').all(),
};

/**
 * Bucle agéntico canónico.
 *  - La decisión de seguir/terminar la toma `stop_reason`, NO el análisis del texto.
 *  - maxTurns es una red de seguridad (circuit breaker), no el criterio normal de parada.
 */
export async function runAgent({ system, prompt, tools = TOOLS, handlers = HANDLERS, model = MODEL, maxTurns = 10, log = true, name = 'agente' }) {
  const messages = [{ role: 'user', content: prompt }];
  for (let turno = 1; turno <= maxTurns; turno++) {
    const r = await client.messages.create({ model, max_tokens: 4096, system, tools, messages });
    messages.push({ role: 'assistant', content: r.content });
    if (log) console.log(`  [${name}] turno ${turno} stop_reason=${r.stop_reason}`);

    if (r.stop_reason === 'end_turn') return { text: textOf(r), messages, turns: turno };
    if (r.stop_reason !== 'tool_use') return { text: textOf(r), messages, turns: turno, abnormal: r.stop_reason }; // max_tokens, refusal…

    const results = [];
    for (const b of r.content.filter((x) => x.type === 'tool_use')) {
      let out, isError = false;
      try { out = await handlers[b.name](b.input); } catch (e) { out = { error: e.message }; isError = true; }
      if (log) console.log(`  [${name}]   🔧 ${b.name}(${JSON.stringify(b.input)})`);
      results.push({ type: 'tool_result', tool_use_id: b.id, is_error: isError, content: JSON.stringify(out) });
    }
    messages.push({ role: 'user', content: results });
  }
  return { text: '(maxTurns alcanzado)', messages, turns: maxTurns, abnormal: 'max_turns' };
}
