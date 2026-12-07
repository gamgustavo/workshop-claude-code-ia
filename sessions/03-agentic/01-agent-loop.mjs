// Ejercicio 3.1 — El bucle agéntico y el control mediante stop_reason
// stop_reason = "tool_use"  → ejecuta las herramientas, devuelve tool_result, SIGUE.
// stop_reason = "end_turn"  → el modelo terminó, PARA.
// Otros (max_tokens, refusal, pause_turn) → manejo explícito.
import { title } from '../../shared/client.mjs';
import { runAgent } from './lib.mjs';

title('Agente: investiga y responde');
const r = await runAgent({
  system: 'Eres analista de solicitudes. Usa las herramientas para responder con datos reales; no adivines.',
  prompt: process.argv[2] ?? 'Dame las solicitudes de urgencia alta y dime cuál es la más grave leyendo su texto completo.',
});
title(`Respuesta (en ${r.turns} turnos)`);
console.log(r.text);

console.log(`
🚫 ANTI-PATRONES de terminación (no los hagas):
  1. Parsear el texto del asistente buscando "listo"/"terminé" para decidir si parar.
  2. Usar SOLO un tope de iteraciones como criterio de parada (corta tareas válidas o deja correr tareas rotas).
  3. Asumir que "hay texto en la respuesta" significa que terminó (el modelo puede escribir texto Y pedir una herramienta).
✅ Usa stop_reason; deja maxTurns como interruptor de seguridad, y registra cuando se dispara.`);
