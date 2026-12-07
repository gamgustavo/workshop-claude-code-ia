// Ejercicio 1.2 — Few-shot: cuándo los ejemplos superan a las instrucciones
// Los ejemplos enseñan FORMATO y CASOS BORDE que son difíciles de describir con palabras.
import { client, MODEL, solicitudes, textOf, title } from '../../shared/client.mjs';

const system = 'Clasificas solicitudes a una oficina de servicio civil. Responde SOLO: categoria | urgencia. ' +
  'Categorías: constancia_laboral, nombramiento, licencia, queja, consulta_salario, otro.';

// Ejemplos como turnos de conversación. Incluye el caso bordeline (consulta enojada ≠ queja)
const EJEMPLOS = [
  ['Necesito una constancia de que trabajé aquí del 2015 al 2019.', 'constancia_laboral | baja'],
  ['Estoy furioso, llevo 2 meses sin cobrar mi sueldo y nadie me contesta!!', 'consulta_salario | alta'],
  ['Mi supervisor me insulta y me niega permisos sin razón. Quiero denunciarlo.', 'queja | alta'],
  ['¿Dónde puedo consultar el reglamento de vacaciones?', 'otro | baja'],
];
const shots = EJEMPLOS.flatMap(([u, a]) => [
  { role: 'user', content: u },
  { role: 'assistant', content: a },
]);

const evalSet = solicitudes();
let ok0 = 0, okN = 0;

for (const s of evalSet) {
  const [zero, few] = await Promise.all([
    client.messages.create({ model: MODEL, max_tokens: 4096, system, messages: [{ role: 'user', content: s.texto }] }),
    client.messages.create({ model: MODEL, max_tokens: 4096, system, messages: [...shots, { role: 'user', content: s.texto }] }),
  ]);
  const z = textOf(zero).split('|')[0].trim();
  const f = textOf(few).split('|')[0].trim();
  ok0 += z === s.categoria; okN += f === s.categoria;
  console.log(`${s.id}  esperado=${s.categoria.padEnd(18)} zero=${z.padEnd(18)}${z === s.categoria ? '✅' : '❌'} few=${f.padEnd(18)}${f === s.categoria ? '✅' : '❌'}`);
}
title('Resultado');
console.log(`zero-shot: ${ok0}/${evalSet.length}   few-shot: ${okN}/${evalSet.length}`);
console.log('\n👉 Reto: agrega UN ejemplo que arregle el caso que más falla y vuelve a medir.');
