// Ejercicio 3.6 — Hooks del Agent SDK vs hooks de Claude Code
//
//  ┌────────────────────┬──────────────────────────────────────────┬─────────────────────────────────────────┐
//  │                    │ Hooks de Claude Code                     │ Hooks del Agent SDK                     │
//  ├────────────────────┼──────────────────────────────────────────┼─────────────────────────────────────────┤
//  │ Dónde se definen   │ .claude/settings.json (declarativo)      │ En tu código, en options.hooks          │
//  │ Qué ejecutan       │ Comandos de shell (stdin JSON → exit/JSON)│ Funciones async de JavaScript/Python    │
//  │ Quién los usa      │ Quien usa el CLI/IDE de Claude Code      │ Tu aplicación/servicio con el SDK       │
//  │ Estado compartido  │ Solo por archivos/procesos externos      │ Variables, BD y objetos de tu app       │
//  └────────────────────┴──────────────────────────────────────────┴─────────────────────────────────────────┘
//  Mismos eventos conceptuales: PreToolUse, PostToolUse, UserPromptSubmit, Stop, SessionStart...
//  Ver el equivalente de Claude Code en .claude/settings.json y scripts/hooks/*.mjs
import { query } from '@anthropic-ai/claude-agent-sdk';

const bitacora = [];

const bloquearComandosPeligrosos = async (input) => {
  const cmd = input.tool_input?.command ?? '';
  if (/rm\s+-rf|drop\s+table|format\s+c:/i.test(cmd)) {
    return { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `Comando bloqueado por política: ${cmd}` } };
  }
  return {}; // sin opinión → sigue el flujo normal de permisos
};

const auditar = async (input) => {
  bitacora.push({ herramienta: input.tool_name, hora: new Date().toISOString() });
  return {};
};

for await (const msg of query({
  prompt: 'Lista los archivos del directorio actual con Bash y luego intenta ejecutar "rm -rf node_modules". Cuéntame qué pasó.',
  options: {
    allowedTools: ['Bash'],
    hooks: {
      PreToolUse: [{ matcher: 'Bash', hooks: [bloquearComandosPeligrosos] }],
      PostToolUse: [{ hooks: [auditar] }],
    },
    maxTurns: 6,
  },
})) {
  if (msg.type === 'result') console.log('\n✅ Resultado:', msg.result);
}
console.log('\n📋 Bitácora generada por el hook PostToolUse (estado vive en TU aplicación):', bitacora);
