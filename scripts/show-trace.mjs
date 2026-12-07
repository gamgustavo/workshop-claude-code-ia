// Resume .claude/logs/tools.jsonl (generado por el hook log-tools): ¿qué herramientas/MCP intervinieron?
import { readFileSync, existsSync } from 'node:fs';

const f = '.claude/logs/tools.jsonl';
if (!existsSync(f)) { console.log('Aún no hay bitácora. Usa Claude Code en este repo y vuelve a correr esto.'); process.exit(0); }

const rows = readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const count = {};
for (const r of rows) count[r.tool] = (count[r.tool] ?? 0) + 1;

console.log(`\nÚltimas ${Math.min(15, rows.length)} llamadas:`);
for (const r of rows.slice(-15)) console.log(`  ${r.t.slice(11, 19)}  ${r.tool.padEnd(34)} ${r.detalle ?? ''}`);
console.log('\nResumen por herramienta:');
for (const [k, v] of Object.entries(count).sort((a, b) => b[1] - a[1])) console.log(`  ${String(v).padStart(3)} × ${k}${k.startsWith('mcp__') ? '   ← servidor MCP' : ''}${k === 'Task' || k === 'Agent' ? '   ← subagente' : ''}${k === 'Skill' ? '   ← skill' : ''}`);
