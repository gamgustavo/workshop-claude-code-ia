// Ejercicio 2.6 — Herramientas integradas: búsqueda web y ejecución de código
// Son herramientas "server-side": Anthropic las ejecuta por ti; tú solo las declaras.
// ⚠️ Los identificadores de versión cambian con el tiempo: confirma en la documentación oficial
//    (docs.claude.com → Tools → Web search / Code execution) si recibes un error de tipo desconocido.
import { client, MODEL, title, textOf } from '../../shared/client.mjs';

// 1) Búsqueda web: devuelve citas con URL → base de la "procedencia" (ver 2.7)
title('Búsqueda web');
const web = await client.messages.create({
  model: MODEL, max_tokens: 4096,
  tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3 }],
  messages: [{ role: 'user', content: 'Resume en 3 viñetas qué es el Model Context Protocol (MCP) y cita las fuentes.' }],
});
console.log(textOf(web));
const citas = web.content.flatMap((b) => b.citations ?? []).map((c) => c.url);
console.log('\nFuentes citadas:', [...new Set(citas)]);

// 2) Ejecución de código: el modelo escribe y CORRE Python en un sandbox para calcular de verdad
title('Ejecución de código');
const code = await client.beta.messages.create({
  model: MODEL, max_tokens: 4096,
  betas: ['code-execution-2025-08-25'],
  tools: [{ type: 'code_execution_20250825', name: 'code_execution' }],
  messages: [{ role: 'user', content: 'Calcula la desviación estándar muestral de [12, 15, 11, 19, 14, 22, 13] ejecutando código, y muéstrame el resultado.' }],
});
console.log(code.content.filter((b) => b.type === 'text').map((b) => b.text).join(''));
console.log('\n📌 Úsalas cuando el cálculo/dato debe ser VERIFICABLE: el modelo no "estima" una desviación estándar, la computa.');
