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
2. "queja" solo si el centro del mensaje es denunciar un trato o incumplimiento; una consulta enojada sigue siendo la consulta.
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
    max_tokens: 200,
    system,
    messages: [{ role: 'user', content: caso.texto }],
  });
  title(nombre);
  console.log(textOf(r));
}

console.log('\n👉 Pruébalo con otro caso:  npm run s1:01 -- SOL-012');
