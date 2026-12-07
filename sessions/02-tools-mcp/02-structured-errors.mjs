// Ejercicio 2.2 — Respuestas de error estructuradas
// Un "Error: failed" no le sirve al agente. Un error útil dice: categoría, si es reintentable y qué hacer.
import { client, MODEL, title, dump, textOf } from '../../shared/client.mjs';

let llamadasRotas = 0;

/** Backend simulado con 3 tipos de falla distintos */
function obtenerSolicitud({ id }) {
  if (!/^SOL-\d+$/.test(id ?? ''))
    return err('validation', false, `Formato de id inválido: "${id}". Debe ser SOL-<número>.`, 'Corrige el id y reintenta.');
  if (id === 'SOL-404')
    return err('not_found', false, `No existe la solicitud ${id}.`, 'No reintentes. Pide al usuario verificar el id.');
  if (id === 'SOL-500' && llamadasRotas++ < 2)
    return err('transient', true, 'Timeout consultando la base de datos.', 'Reintenta en unos segundos (máx. 3 veces).');
  if (id === 'SOL-403')
    return err('permission', false, `Sin permiso para ver ${id} (expediente reservado).`, 'No reintentes. Escala a un supervisor.');
  return { ok: true, data: { id, categoria: 'licencia', estado: 'abierta' } };
}
const err = (errorCategory, isRetryable, message, hint) => ({ ok: false, errorCategory, isRetryable, message, hint });

const tools = [{
  name: 'obtener_solicitud',
  description: 'Obtiene una solicitud por id (SOL-<n>). Si falla, devuelve {errorCategory, isRetryable, message, hint}: respétalos.',
  input_schema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
}];

const caso = process.argv[2] ?? 'SOL-500'; // prueba: SOL-404, SOL-403, SOL-500, abc
title(`Pidiendo ${caso}`);
const messages = [{ role: 'user', content: `Dame el estado de la solicitud ${caso}. Si falla por algo temporal reintenta; si no, explica qué debo hacer.` }];

for (let turno = 0; turno < 6; turno++) {
  const r = await client.messages.create({ model: MODEL, max_tokens: 4096, tools, messages });
  messages.push({ role: 'assistant', content: r.content });
  if (r.stop_reason !== 'tool_use') { title('Respuesta final'); console.log(textOf(r)); break; }

  const results = r.content.filter((b) => b.type === 'tool_use').map((b) => {
    const out = obtenerSolicitud(b.input);
    dump(`🔧 ${b.name}(${JSON.stringify(b.input)}) →`, out);
    // is_error:true le avisa al modelo que la herramienta falló (no es un dato válido)
    return { type: 'tool_result', tool_use_id: b.id, is_error: !out.ok, content: JSON.stringify(out) };
  });
  messages.push({ role: 'user', content: results });
}
console.log('\n👉 Compara: ¿qué hace el agente con transient vs permission vs not_found? ¿Y si devolvieras solo "Error"?');
