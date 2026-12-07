// Ejercicio 1.1 — System prompts con criterios explícitos
// Idea: "sé un buen clasificador" no es un criterio. Dile al modelo QUÉ cuenta, QUÉ no, y qué hacer en el borde.
import { client, MODEL, solicitudes, textOf, title, dump } from '../../shared/client.mjs';

const VAGO = 'Eres un asistente que clasifica solicitudes ciudadanas. Sé preciso.';

const EXPLICITO = `Clasificas solicitudes dirigidas a una oficina de servicio civil.

CATEGORÍAS (elige exactamente una):
- constancia_laboral: pide un documento que acredite que trabajó/trabaja en el Estado.
- nombramiento: estado o trámite de un nombramiento, ascenso o traslado.
- licencia: permisos (maternidad, estudios, sin goce de sueldo, etc.).
- consulta_salario: pagos faltantes, descuentos erróneos, diferencias de sueldo.
- queja: denuncia de maltrato, incumplimiento o mal servicio hacia una persona/oficina.
- otro: no encaja en ninguna anterior (horarios, prestaciones por fallecimiento, etc.).

REGLAS DE DESEMPATE:
1. Si hay varias peticiones, clasifica por la PRIMERA petición concreta, no por el tono.
2. "queja" si el centro del mensaje es denunciar un mal trato o un incumplimiento REPETIDO del servicio (ej. "es la tercera vez que me dicen que vuelva"); una primera consulta enojada sigue siendo la consulta.
3. No inventes datos que no estén en el texto.

URGENCIA: alta = riesgo económico inmediato o de seguridad; media = trámite con plazo; baja = informativo.
Responde SOLO con: categoria | urgencia`;

const caso = solicitudes().find((s) => s.id === process.argv[2]) ?? solicitudes().find((s) => s.id === 'SOL-009');

title(`Solicitud ${caso.id}`);
dump('texto', caso.texto);
dump('esperado', `${caso.categoria} | ${caso.urgencia}`);

for (const [nombre, system] of [['system prompt VAGO', VAGO], ['system prompt EXPLÍCITO', EXPLICITO]]) {
  const r = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system,
    messages: [{ role: 'user', content: caso.texto }],
  });
  title(nombre);
  // Si el modelo no devolvió texto (p. ej. pidió aclaración o se cortó), lo mostramos en vez de imprimir una línea vacía
  console.log(textOf(r) || `(sin texto · stop_reason=${r.stop_reason} · bloques=${r.content.map((b) => b.type).join(',') || 'ninguno'})`);
}

console.log(`
📖 ¿Qué se compara aquí?
   Ambos reciben LA MISMA solicitud. Lo único que cambia es el system prompt:
   · VAGO     → "sé preciso": el modelo improvisa formato y categorías (a veces ni responde en el formato esperado).
   · EXPLÍCITO → categorías definidas + reglas de desempate + formato exacto → respuesta "categoria | urgencia".
   Compara cada salida con la línea "esperado" de arriba. Esa diferencia ES la lección del ejercicio 1.1.`);

console.log('\n👉 Pruébalo con otro caso:  npm run s1:01 -- SOL-012');
