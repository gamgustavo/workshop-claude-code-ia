// Ejercicio 1.6 — Revisión multi-instancia y multi-pasada
// Problema: un modelo que revisa su propio trabajo en la MISMA conversación tiende a confirmarse.
// Solución: (1) instancia independiente sin el razonamiento original, (2) pasadas por elemento + pasada de integración.
import { client, MODEL, FAST_MODEL, solicitudes, textOf, toolUseOf, title, dump, CATEGORIAS } from '../../shared/client.mjs';
import { registrarSolicitud } from './03-structured-output.mjs';

const data = solicitudes();

// PASADA 1 — por elemento, en paralelo (contexto pequeño y enfocado por solicitud)
title('Pasada 1: clasificación por elemento (paralelo)');
const clasif = await Promise.all(data.map(async (s) => {
  const r = await client.messages.create({
    model: FAST_MODEL, max_tokens: 4096, tools: [registrarSolicitud],
    tool_choice: { type: 'tool', name: 'registrar_solicitud' },
    messages: [{ role: 'user', content: `Clasifica y registra:\n\n${s.texto}` }],
  });
  return { id: s.id, texto: s.texto, ...toolUseOf(r).input };
}));
console.log(clasif.map((c) => `${c.id}: ${c.categoria}`).join('\n'));

// PASADA 2 — revisor INDEPENDIENTE: ve texto + etiqueta, NO el razonamiento del clasificador.
title('Pasada 2: revisor independiente (instancia nueva, sin contexto previo)');
const veredictos = await Promise.all(clasif.map(async (c) => {
  const r = await client.messages.create({
    model: MODEL, max_tokens: 4096,
    system: `Eres auditor. Dada una solicitud y una categoría propuesta, di si es correcta. Categorías válidas: ${CATEGORIAS.join(', ')}. ` +
            'Responde JSON: {"correcta":boolean,"sugerida":"...","motivo":"..."}',
    messages: [{ role: 'user', content: `Solicitud: ${c.texto}\nCategoría propuesta: ${c.categoria}` }],
  });
  try { return { id: c.id, ...JSON.parse(textOf(r).match(/\{[\s\S]*\}/)[0]) }; } catch { return { id: c.id, correcta: null }; }
}));
const discrepancias = veredictos.filter((v) => v.correcta === false);
dump('discrepancias', discrepancias);

// PASADA 3 — integración: problemas que solo se ven mirando TODO el lote (duplicados, patrones)
title('Pasada 3: integración entre elementos');
const r3 = await client.messages.create({
  model: MODEL, max_tokens: 4096,
  system: 'Analiza el lote completo y reporta: (a) posibles duplicados/seguimientos del mismo caso, (b) patrones de queja recurrente por canal. Sé breve y cita IDs.',
  messages: [{ role: 'user', content: clasif.map((c) => `${c.id} [${c.categoria}] ${c.texto}`).join('\n') }],
});
console.log(textOf(r3));
console.log('\n👉 Reto: ¿qué cambia si la pasada 2 usa el mismo modelo pero en la misma conversación? Pruébalo y compara.');
