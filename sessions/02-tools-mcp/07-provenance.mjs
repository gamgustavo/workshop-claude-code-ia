// Ejercicio 2.7 — Procedencia de la información y síntesis multi-fuente
// Dos fuentes dicen cosas distintas. Un buen sistema NO las promedia ni escoge en silencio:
// conserva el dato, su fuente y su fecha, y marca el conflicto.
import { client, MODEL, toolUseOf, title, dump } from '../../shared/client.mjs';

const FUENTES = [
  { id: 'F1', nombre: 'Informe anual de RRHH', fecha: '2025-12-31', texto: 'La plantilla activa es de 4,820 trabajadores. La rotación anual fue del 6.1%.' },
  { id: 'F2', nombre: 'Boletín interno de febrero', fecha: '2026-02-15', texto: 'Tras la fusión de dos dependencias, la plantilla activa asciende a 5,140 trabajadores.' },
  { id: 'F3', nombre: 'Nota de prensa', fecha: '2026-01-10', texto: 'La oficina atiende en promedio 310 solicitudes diarias.' },
];

const tool = {
  name: 'entregar_sintesis',
  description: 'Entrega la síntesis. Cada afirmación debe citar sus fuentes. Si dos fuentes difieren, repórtalo en conflictos (no elijas una en silencio).',
  input_schema: {
    type: 'object',
    properties: {
      afirmaciones: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            texto: { type: 'string' },
            fuentes: { type: 'array', items: { type: 'string' }, minItems: 1, description: 'IDs de fuente (F1, F2…)' },
            fecha_dato: { type: 'string', description: 'Fecha de la fuente más reciente que respalda el dato' },
          },
          required: ['texto', 'fuentes', 'fecha_dato'],
        },
      },
      conflictos: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            tema: { type: 'string' },
            valores: { type: 'array', items: { type: 'object', properties: { valor: { type: 'string' }, fuente: { type: 'string' }, fecha: { type: 'string' }, }, required: ['valor', 'fuente', 'fecha'] } },
            posible_explicacion: { type: 'string', description: 'Ej.: fechas distintas, definiciones distintas' },
          },
          required: ['tema', 'valores'],
        },
      },
    },
    required: ['afirmaciones', 'conflictos'],
  },
};

const contexto = FUENTES.map((f) => `[${f.id}] ${f.nombre} (${f.fecha}): ${f.texto}`).join('\n');
const r = await client.messages.create({
  model: MODEL, max_tokens: 1200, tools: [tool], tool_choice: { type: 'tool', name: 'entregar_sintesis' },
  system: 'Sintetizas fuentes. Reglas: 1) cada dato lleva su fuente y fecha; 2) los datos más recientes tienen precedencia SOLO si el tema es el mismo, pero igual reporta el conflicto; 3) nunca inventes.',
  messages: [{ role: 'user', content: `¿Cuántos trabajadores tiene la oficina y cuánta demanda atiende?\n\n${contexto}` }],
});
title('Síntesis con procedencia');
dump('resultado', toolUseOf(r).input);
console.log('\n👉 Reto: cambia las fechas de F1 y F2 y observa si el "posible_explicacion" cambia.');
