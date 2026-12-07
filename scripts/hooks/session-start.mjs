// Hook SessionStart: lo que imprimas por stdout se agrega al contexto de Claude al iniciar la sesión.
import { readdirSync, existsSync, readFileSync } from 'node:fs';

const n = existsSync('participants') ? readdirSync('participants').filter((f) => f.endsWith('.json') && !f.startsWith('_')).length : 0;
let hechos = 0;
try { hechos = JSON.parse(readFileSync('.workshop-state/progress.json', 'utf8')).hechos.length; } catch {}

console.log(`[hook SessionStart] Workshop Claude Code IA · participantes: ${n} · ejercicios completados por esta persona: ${hechos}. ` +
  'Actúa como GUÍA (ver "Modo guía" en CLAUDE.md): en tu primer mensaje da la bienvenida y sugiere ' +
  (hechos ? '/siguiente.' : '/empezar.'));
