// Hook SessionStart: lo que imprimas por stdout se agrega al contexto de Claude al iniciar la sesión.
import { readdirSync, existsSync } from 'node:fs';

const n = existsSync('participants') ? readdirSync('participants').filter((f) => f.endsWith('.json') && !f.startsWith('_')).length : 0;
console.log(`[hook SessionStart] Workshop Claude Code IA. Participantes registrados: ${n}. ` +
  'Recuerda: cada participante edita solo participants/<su-usuario>.json. Usa /nuevo-participante para empezar.');
