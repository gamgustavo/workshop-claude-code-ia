// Utilidades compartidas por todos los ejercicios.
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));

export const MODEL = process.env.MODEL ?? 'claude-sonnet-5-5';
export const FAST_MODEL = process.env.FAST_MODEL ?? 'claude-haiku-5-5';

if (!process.env.ANTHROPIC_API_KEY && !process.argv.includes('--dry')) {
  console.error('\n⚠️  Falta ANTHROPIC_API_KEY. Revisa .env.example (o usa --dry si el ejercicio lo soporta).\n');
  process.exit(1);
}

// apiKey de relleno solo para permitir --dry (ver arriba); las llamadas reales exigen la variable de entorno
export const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? 'dry-run' });

// Los ejercicios necesitan respuestas cortas y tool_choice forzado: desactivamos el "thinking" por defecto.
// (Con thinking activo, un max_tokens bajo se gasta pensando y la respuesta sale vacía.) Para activarlo: THINKING=on
if (process.env.THINKING !== 'on') {
  for (const res of [client.messages, client.beta?.messages]) {
    if (!res) continue;
    const create = res.create.bind(res);
    res.create = (body, opts) => create({ thinking: { type: 'disabled' }, ...body }, opts);
  }
}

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
