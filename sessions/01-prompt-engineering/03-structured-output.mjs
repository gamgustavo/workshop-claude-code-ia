// Ejercicio 1.3 — Salida estructurada mediante esquemas de herramientas
// Truco: define una "herramienta" cuyo input_schema ES el JSON que quieres, y fuerza su uso con tool_choice.
// No hace falta ejecutar nada: lo que importa es el `input` que produce el modelo.
import { client, MODEL, solicitudes, toolUseOf, title, dump, CATEGORIAS } from '../../shared/client.mjs';

export const registrarSolicitud = {
  name: 'registrar_solicitud',
  description: 'Registra la solicitud ciudadana ya clasificada. Úsala siempre para entregar el resultado.',
  input_schema: {
    type: 'object',
    properties: {
      categoria: { type: 'string', enum: [...CATEGORIAS], description: 'Categoría principal' },
      urgencia: { type: 'string', enum: ['alta', 'media', 'baja'] },
      resumen: { type: 'string', description: 'Una frase, máximo 140 caracteres' },
      // Campo OPCIONAL y NULLABLE: evita que el modelo invente datos que no están en el texto
      periodo_laborado: {
        type: ['object', 'null'],
        properties: { desde: { type: ['string', 'null'] }, hasta: { type: ['string', 'null'] } },
        description: 'Solo si el texto menciona años/fechas de trabajo. Si no, null.',
      },
      peticiones_adicionales: {
        type: 'array',
        items: { type: 'string' },
        description: 'Otras peticiones distintas a la principal',
      },
      categoria_detalle: { type: ['string', 'null'], description: 'Solo si categoria = "otro": descríbela' },
    },
    required: ['categoria', 'urgencia', 'resumen', 'peticiones_adicionales'],
  },
};

if (process.argv[1].endsWith('03-structured-output.mjs')) {
  for (const id of ['SOL-001', 'SOL-012']) {
    const s = solicitudes().find((x) => x.id === id);
    const r = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      tools: [registrarSolicitud],
      tool_choice: { type: 'tool', name: 'registrar_solicitud' }, // ← fuerza la salida estructurada
      messages: [{ role: 'user', content: `Clasifica y registra:\n\n${s.texto}` }],
    });
    title(id);
    dump('texto', s.texto);
    dump('input estructurado', toolUseOf(r).input);
  }
  console.log('\n👉 Observa: el esquema garantiza la SINTAXIS (JSON válido, enum correcto), no la SEMÁNTICA. De eso trata el 1.4.');
}
