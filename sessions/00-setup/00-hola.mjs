// Demo 0 — "Hola, API": la llamada más pequeña posible a un modelo de lenguaje.
// Sirve para (1) comprobar que tu clave funciona y (2) ver los tres conceptos base:
//   · la API NO tiene memoria: tú envías la conversación completa en cada llamada
//   · system = instrucciones del rol · messages = turnos user/assistant
//   · el costo se mide en TOKENS (entrada + salida), y max_tokens limita lo que puede gastar la salida
import { client, MODEL, textOf, title, dump } from '../../shared/client.mjs';

const r = await client.messages.create({
  model: MODEL,
  max_tokens: 100, // tope de la respuesta: así cualquier prueba cuesta centavos
  system: 'Eres un asistente breve. Responde en una sola frase en español.',
  messages: [{ role: 'user', content: 'Explícame qué es un token en un modelo de lenguaje.' }],
});

title('Respuesta');
console.log(textOf(r));

title('Lo que realmente pasó');
dump('modelo', r.model);
dump('stop_reason', r.stop_reason); // end_turn = terminó solo · max_tokens = se cortó por el tope
dump('tokens', { entrada: r.usage.input_tokens, salida: r.usage.output_tokens });

console.log('\n📌 Prueba: cambia max_tokens a 10 y vuelve a correrlo. Verás stop_reason="max_tokens": la respuesta se corta a media frase.');
