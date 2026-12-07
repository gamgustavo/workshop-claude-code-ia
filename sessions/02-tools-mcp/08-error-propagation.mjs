// Ejercicio 2.8 — Propagación de errores en sistemas multi-agente
// Cuando un subagente falla, el coordinador debe recibir CONTEXTO ÚTIL, no silencio ni un abort total.
// Comparamos 3 políticas con el mismo fallo simulado.
import { client, MODEL, textOf, title } from '../../shared/client.mjs';

// Subagentes simulados: uno falla
const subagentes = {
  normativa: async () => ({ ok: true, hallazgos: ['Art. 12: licencia de maternidad = 84 días.'] }),
  jurisprudencia: async () => ({
    ok: false,
    error: { categoria: 'transient', intentado: 'consulta a base de fallos (3 reintentos)', detalle: 'Timeout del servicio', resultado_parcial: ['2 fallos encontrados en caché local, sin verificar'], alternativas: ['reintentar más tarde', 'usar fuente secundaria'] },
  }),
};

const resultados = {};
for (const [n, f] of Object.entries(subagentes)) resultados[n] = await f();

const politicas = {
  'A) SILENCIAR (anti-patrón): el fallo se convierte en lista vacía':
    { normativa: resultados.normativa.hallazgos, jurisprudencia: [] },
  'B) ABORTAR TODO (anti-patrón): un fallo mata el flujo': null,
  'C) PROPAGAR CONTEXTO (recomendado): error estructurado + parcial + alternativas':
    { normativa: resultados.normativa.hallazgos, jurisprudencia: { ESTADO: 'FALLÓ', ...resultados.jurisprudencia.error } },
};

for (const [nombre, payload] of Object.entries(politicas)) {
  title(nombre);
  if (!payload) { console.log('❌ Sin respuesta: se perdió también el resultado válido de "normativa".'); continue; }
  const r = await client.messages.create({
    model: MODEL, max_tokens: 4096,
    system: 'Eres coordinador. Redacta una respuesta para el usuario con los hallazgos recibidos. Declara explícitamente cualquier cobertura incompleta.',
    messages: [{ role: 'user', content: `Pregunta: ¿cuánto dura la licencia de maternidad y hay jurisprudencia?\n\nResultados de subagentes:\n${JSON.stringify(payload, null, 2)}` }],
  });
  console.log(textOf(r));
}
console.log('\n👉 Observa: en A el coordinador afirma "no hay jurisprudencia" (FALSO). En C declara la brecha de cobertura.');
