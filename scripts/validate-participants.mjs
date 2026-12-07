// Valida participants/*.json. Sin dependencias (lo corre Amplify y el CI).
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const FUNCIONALIDADES = ['Prompt engineering', 'Salida estructurada', 'Skills', 'Comandos', 'Subagentes', 'Hooks', 'MCP', 'Agent SDK', 'Sesiones'];

export function validateParticipant(filename, raw) {
  const errors = [];
  let p;
  try { p = JSON.parse(raw); } catch (e) { return [`JSON inválido: ${e.message}`]; }
  const user = filename.replace(/\.json$/, '');
  const str = (k, max) => {
    if (typeof p[k] !== 'string' || !p[k].trim()) errors.push(`"${k}" es obligatorio (texto)`);
    else if (p[k].length > max) errors.push(`"${k}" excede ${max} caracteres`);
  };
  str('github', 39); str('nombre', 60); str('rol', 60); str('mensaje', 140); str('funcionalidad_favorita', 40);
  if (p.github && p.github !== user) errors.push(`"github" (${p.github}) debe coincidir con el nombre del archivo (${user}.json)`);
  if (p.funcionalidad_favorita && !FUNCIONALIDADES.includes(p.funcionalidad_favorita))
    errors.push(`"funcionalidad_favorita" debe ser una de: ${FUNCIONALIDADES.join(', ')}`);
  if (/<[a-z!/][^>]*>/i.test(raw)) errors.push('No se permite HTML en los campos');
  const extra = Object.keys(p).filter((k) => !['github', 'nombre', 'rol', 'funcionalidad_favorita', 'mensaje'].includes(k));
  if (extra.length) errors.push(`Campos no permitidos: ${extra.join(', ')}`);
  return errors;
}

export function loadParticipants(dir = 'participants') {
  return readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_'))
    .map((f) => ({ file: f, raw: readFileSync(`${dir}/${f}`, 'utf8') }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let bad = 0;
  const list = loadParticipants();
  for (const { file, raw } of list) {
    const errs = validateParticipant(file, raw);
    if (errs.length) { bad++; console.error(`❌ ${file}\n   - ${errs.join('\n   - ')}`); }
  }
  console.log(`${list.length - bad}/${list.length} participantes válidos`);
  process.exit(bad ? 1 : 0);
}
