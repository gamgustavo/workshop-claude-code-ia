// Ejercicio 3.8 — Estado de sesión y reanudación
// Claude Code:  claude --continue  (última sesión) · claude --resume (elegir) · /compact (resumir contexto) · /clear
// Agent SDK:    guarda el session_id del mensaje "init" y pásalo en options.resume. Con forkSession:true bifurcas sin tocar el original.
// API cruda:    la "sesión" ES tu arreglo `messages`: persístelo (archivo/BD) y vuelve a enviarlo.
import { query } from '@anthropic-ai/claude-agent-sdk';

async function turno(prompt, options = {}) {
  let sessionId, texto = '';
  for await (const m of query({ prompt, options: { maxTurns: 3, ...options } })) {
    if (m.type === 'system' && m.subtype === 'init') sessionId = m.session_id;
    if (m.type === 'result') texto = m.result;
  }
  return { sessionId, texto };
}

console.log('── Sesión 1 ──');
const a = await turno('Recuerda este dato: el código del caso es ALFA-7. Confirma con una palabra.');
console.log(a.texto, `(session_id=${a.sessionId})`);

console.log('── Reanudada (resume) ──');
const b = await turno('¿Cuál era el código del caso?', { resume: a.sessionId });
console.log(b.texto);

console.log('── Bifurcada (fork): cambia el dato sin afectar la original ──');
const c = await turno('Cambia: ahora el código es BETA-9. ¿Cuál es el código?', { resume: a.sessionId, forkSession: true });
console.log(c.texto, `(nuevo session_id=${c.sessionId})`);

console.log('── La original sigue intacta ──');
const d = await turno('¿Cuál era el código del caso?', { resume: a.sessionId });
console.log(d.texto);

console.log('\n📌 Cuándo reanudar vs empezar de cero: si los datos de la sesión previa pueden estar OBSOLETOS (archivos cambiaron), mejor sesión nueva con un resumen de lo aprendido.');
