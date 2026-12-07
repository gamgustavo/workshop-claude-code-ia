// Ejercicio 1.7 — Revisión humana y calibración de confianza
// La confianza que reporta el modelo NO es una probabilidad: hay que CALIBRARLA contra datos etiquetados
// antes de usarla para decidir qué se automatiza y qué va a una persona.
import { client, MODEL, solicitudes, toolUseOf, title, CATEGORIAS } from '../../shared/client.mjs';

const tool = {
  name: 'clasificar',
  description: 'Clasifica con una confianza declarada y marca ambigüedad.',
  input_schema: {
    type: 'object',
    properties: {
      categoria: { type: 'string', enum: [...CATEGORIAS] },
      confianza: { type: 'number', minimum: 0, maximum: 1, description: '0.9+ solo si el texto es inequívoco' },
      ambigua: { type: 'boolean', description: 'true si el texto contiene varias peticiones o categorías plausibles' },
      motivo_duda: { type: ['string', 'null'] },
    },
    required: ['categoria', 'confianza', 'ambigua'],
  },
};

const filas = await Promise.all(solicitudes().map(async (s) => {
  const r = await client.messages.create({
    model: MODEL, max_tokens: 4096, tools: [tool], tool_choice: { type: 'tool', name: 'clasificar' },
    messages: [{ role: 'user', content: s.texto }],
  });
  const o = toolUseOf(r).input;
  return { id: s.id, ...o, acierto: o.categoria === s.categoria };
}));

title('Calibración: precisión real por tramo de confianza');
for (const [lo, hi] of [[0, 0.7], [0.7, 0.9], [0.9, 1.01]]) {
  const t = filas.filter((f) => f.confianza >= lo && f.confianza < hi);
  if (t.length) console.log(`confianza ${lo}–${Math.min(hi, 1)}: n=${t.length}  precisión real=${(100 * t.filter((x) => x.acierto).length / t.length).toFixed(0)}%`);
}

// Política de enrutamiento: ajusta el umbral con los números de arriba, no por intuición.
const UMBRAL = 0.85;
title(`Enrutamiento (umbral ${UMBRAL})`);
for (const f of filas) {
  const ruta = f.ambigua || f.confianza < UMBRAL ? '👤 revisión humana' : '🤖 automático';
  console.log(`${f.id} ${f.categoria.padEnd(18)} conf=${f.confianza.toFixed(2)} ambigua=${f.ambigua}  → ${ruta}`);
}
console.log('\n📌 Además del umbral: muestrea al azar una parte de lo "automático" para seguir midiendo (muestreo estratificado).');
