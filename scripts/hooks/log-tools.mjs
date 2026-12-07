// Hook PostToolUse (todas las herramientas): bitácora local de qué piezas intervinieron.
// Ejecuta `node scripts/show-trace.mjs` para ver el resumen: así responden "¿qué elementos intervinieron?".
import { readInput } from './_io.mjs';
import { mkdirSync, appendFileSync } from 'node:fs';

const i = await readInput();
mkdirSync('.claude/logs', { recursive: true });
appendFileSync('.claude/logs/tools.jsonl', JSON.stringify({
  t: new Date().toISOString(),
  tool: i.tool_name,
  mcp: i.tool_name?.startsWith('mcp__') ? i.tool_name.split('__')[1] : null,
  detalle: i.tool_input?.command ?? i.tool_input?.file_path ?? i.tool_input?.description ?? i.tool_input?.prompt?.slice?.(0, 60) ?? null,
}) + '\n');
