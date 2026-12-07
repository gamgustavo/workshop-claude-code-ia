// Utilidades compartidas por todos los ejercicios.
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));

// Por defecto TODO el taller usa el modelo pequeño (Haiku): es el más barato y admite tool_choice forzado.
// Para comparar con uno más grande:  $env:MODEL="claude-sonnet-5-5"  (PowerShell)  ·  set MODEL=claude-sonnet-5-5  (cmd)
export const FAST_MODEL = process.env.FAST_MODEL ?? 'claude-haiku-5-5';
export const MODEL = process.env.MODEL ?? FAST_MODEL;

if (!process.env.ANTHROPIC_API_KEY && !process.argv.includes('--dry')) {
  console.error('\n⚠️  Falta ANTHROPIC_API_KEY. Define la clave temporal en TU terminal (ver TALLER.md, paso 3) o usa --dry si el ejercicio lo soporta.\n');
  process.exit(1);
}
console.error(`\x1b[2m(modelo: ${MODEL})\x1b[0m`);

// apiKey de relleno solo para permitir --dry (ver arriba); las llamadas reales exigen la variable de entorno
export const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? 'dry-run' });

// ── Compatibilidad: algunos modelos (Sonnet/Opus/Fable 5.x) NO admiten tool_choice "tool"/"any".
// Si la API lo rechaza, reintentamos con "auto" + una instrucción explícita de usar la herramienta.
// (Haiku sí lo admite.) Desactiva este comportamiento con TOOL_CHOICE_FALLBACK=off.
let avisado = false;
function conFallback(res) {
  if (!res) return;
  const create = res.create.bind(res);
  res.create = async (body, opts) => {
    try { return await create(body, opts); } catch (e) {
      const tc = body?.tool_choice;
      if (process.env.TOOL_CHOICE_FALLBACK === 'off' || !tc || !['tool', 'any'].includes(tc.type) || !/tool_choice/.test(String(e.message))) throw e;
      if (!avisado) { avisado = true; console.error(`ℹ️  ${body.model} no admite tool_choice="${tc.type}": se usa "auto" + instrucción explícita (ver ejercicio 2.3).`); }
      const nombres = tc.type === 'tool' ? `"${tc.name}"` : body.tools.map((t) => `"${t.name}"`).join(' o ');
      const nudge = `IMPORTANTE: responde ÚNICAMENTE llamando a la herramienta ${nombres}. No escribas texto.`;
      const system = Array.isArray(body.system) ? [...body.system, { type: 'text', text: nudge }] : [body.system, nudge].filter(Boolean).join('\n\n');
      return create({ ...body, tool_choice: { type: 'auto' }, system }, opts);
    }
  };
}
conFallback(client.messages);
conFallback(client.beta?.messages);

export const solicitudes = () =>
  JSON.parse(readFileSync(path.join(here, 'data', 'solicitudes.json'), 'utf8'));

export const CATEGORIAS = ['constancia_laboral', 'nombramiento', 'licencia', 'queja', 'consulta_salario', 'otro'];

export const title = (t) => console.log(`\n\x1b[36m━━ ${t} ━━\x1b[0m`);
export const dump = (label, v) =>
  console.log(`\x1b[33m${label}\x1b[0m`, typeof v === 'string' ? v : JSON.stringify(v, null, 2));

/** Texto concatenado de una respuesta */
export const textOf = (msg) => msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');

/** Primer bloque tool_use de una respuesta */
export const toolUseOf = (msg) => msg.content.find((b) => b.type === 'tool_use');
