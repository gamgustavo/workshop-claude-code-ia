// CLI de apoyo para la "sesión guiada" de Claude Code (lo usan los comandos /empezar, /ejercicio, /siguiente, /sesion).
//   node scripts/workshop.mjs check            diagnóstico del entorno (sin mostrar secretos)
//   node scripts/workshop.mjs list [sesion]    ejercicios con su avance
//   node scripts/workshop.mjs show <id>        ficha completa de un ejercicio
//   node scripts/workshop.mjs next             siguiente ejercicio pendiente
//   node scripts/workshop.mjs done <id>        marcar como hecho
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const EX = JSON.parse(readFileSync('sessions/ejercicios.json', 'utf8'));
const STATE = '.workshop-state/progress.json';
const progress = () => (existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : { hechos: [] });
const save = (p) => { mkdirSync('.workshop-state', { recursive: true }); writeFileSync(STATE, JSON.stringify(p, null, 2)); };
const sh = (c) => { try { return execSync(c, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return ''; } };
const [cmd, arg] = process.argv.slice(2);

const SESIONES = { 1: 'Prompt engineering y salida estructurada', 2: 'Diseño de herramientas e integración MCP', 3: 'Arquitectura agéntica y orquestación' };

if (cmd === 'check') {
  const [maj, min] = process.versions.node.split('.').map(Number);
  const owner = (sh('git remote get-url origin').match(/github\.com[:/]([^/]+)\//) ?? [])[1];
  const checks = [
    ['Node ≥ 22.5', maj > 22 || (maj === 22 && min >= 5), `Tienes ${process.versions.node}. Instala Node 22+ desde nodejs.org`],
    ['Git instalado', !!sh('git --version'), 'Instala Git desde git-scm.com'],
    ['Repositorio git con remoto', !!sh('git remote get-url origin'), 'Clona tu fork con git clone (no descargues el ZIP)'],
    ['Dependencias instaladas (node_modules)', existsSync('node_modules/@anthropic-ai/sdk'), 'Ejecuta: npm install'],
    ['ANTHROPIC_API_KEY definida', !!process.env.ANTHROPIC_API_KEY, 'Defínela en tu terminal ANTES de abrir claude (ver /empezar). NUNCA la pegues en el chat.'],
    ['Ficha de participante creada (participants/<tu-usuario>.json)', !!owner && existsSync(`participants/${owner}.json`), 'Se crea con /nuevo-participante <tu-usuario> "Tu rol"'],
  ];
  for (const [n, ok, fix] of checks) console.log(`${ok ? '✅' : '❌'} ${n}${ok ? '' : `\n     → ${fix}`}`);
  const hechos = progress().hechos.length;
  console.log(`\nAvance: ${hechos}/${EX.length} ejercicios`);
  process.exit(0);
}

if (cmd === 'list') {
  const p = progress();
  for (const e of EX.filter((x) => !arg || String(x.sesion) === arg)) console.log(`${p.hechos.includes(e.id) ? '✔' : '○'} ${e.id.padEnd(5)} S${e.sesion}  ${e.titulo}${e.comando ? `   [${e.comando}]` : ''}`);
  process.exit(0);
}

if (cmd === 'show') {
  const e = EX.find((x) => x.id === arg);
  if (!e) { console.log(`No existe el ejercicio "${arg}". Usa: node scripts/workshop.mjs list`); process.exit(1); }
  console.log(JSON.stringify({ ...e, sesion_nombre: SESIONES[e.sesion], ya_hecho: progress().hechos.includes(e.id) }, null, 2));
  process.exit(0);
}

if (cmd === 'next') {
  const p = progress();
  const e = EX.find((x) => !p.hechos.includes(x.id));
  if (!e) { console.log('🎉 Completaste todos los ejercicios.'); process.exit(0); }
  console.log(`Siguiente: ${e.id} — ${e.titulo}\n(usa: node scripts/workshop.mjs show ${e.id})`);
  process.exit(0);
}

if (cmd === 'done') {
  if (!EX.some((x) => x.id === arg)) { console.log(`No existe "${arg}"`); process.exit(1); }
  const p = progress();
  if (!p.hechos.includes(arg)) p.hechos.push(arg);
  save(p);
  console.log(`✔ ${arg} marcado. Avance: ${p.hechos.length}/${EX.length}`);
  process.exit(0);
}

console.log('Uso: node scripts/workshop.mjs check | list [sesion] | show <id> | next | done <id>');
