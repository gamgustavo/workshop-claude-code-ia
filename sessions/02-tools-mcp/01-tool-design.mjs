// Ejercicio 2.1 — Diseño de interfaces de herramientas: nombres, descripciones y esquemas
// El modelo elige herramientas LEYENDO nombre + descripción + esquema. Es el "prompt" de la herramienta.
// Mismo pedido, dos juegos de herramientas: observa cuál herramienta elige y con qué argumentos.
import { client, MODEL, title, dump } from '../../shared/client.mjs';

const MALAS = [
  { name: 'get_data', description: 'Obtiene datos.', input_schema: { type: 'object', properties: { q: { type: 'string' } }, required: ['q'] } },
  { name: 'search', description: 'Busca cosas.', input_schema: { type: 'object', properties: { q: { type: 'string' } }, required: ['q'] } },
];

const BUENAS = [
  {
    name: 'buscar_solicitudes',
    description:
      'Busca solicitudes ciudadanas por filtros. Devuelve lista resumida (id, categoria, urgencia, fecha, 100 primeros caracteres del texto). ' +
      'Úsala para explorar o contar; NO para leer el texto completo de un caso (para eso usa obtener_solicitud). ' +
      'Si no pasas filtros devuelve las 20 más recientes.',
    input_schema: {
      type: 'object',
      properties: {
        categoria: { type: 'string', enum: ['constancia_laboral', 'nombramiento', 'licencia', 'queja', 'consulta_salario', 'otro'] },
        urgencia: { type: 'string', enum: ['alta', 'media', 'baja'] },
        desde: { type: 'string', description: 'Fecha ISO YYYY-MM-DD (inclusive)' },
        limite: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
      },
    },
  },
  {
    name: 'obtener_solicitud',
    description:
      'Obtiene UNA solicitud completa por su id exacto (formato SOL-123), con texto íntegro y estado. ' +
      'Requiere haber obtenido el id antes con buscar_solicitudes. No acepta búsquedas por texto.',
    input_schema: { type: 'object', properties: { id: { type: 'string', pattern: '^SOL-\\d+$' } }, required: ['id'] },
  },
];

const pedido = 'Muéstrame el texto completo del reclamo de mayor urgencia que haya llegado esta semana.';

for (const [nombre, tools] of [['HERRAMIENTAS AMBIGUAS', MALAS], ['HERRAMIENTAS BIEN DISEÑADAS', BUENAS]]) {
  const r = await client.messages.create({ model: MODEL, max_tokens: 4096, tools, messages: [{ role: 'user', content: pedido }] });
  title(nombre);
  for (const b of r.content) {
    if (b.type === 'text') console.log('💬', b.text);
    if (b.type === 'tool_use') dump(`🔧 ${b.name}`, b.input);
  }
}
console.log('\n👉 Checklist: ¿nombre = verbo+objeto? ¿dice CUÁNDO usarla y cuándo NO? ¿enum en vez de texto libre? ¿límites y defaults explícitos?');
