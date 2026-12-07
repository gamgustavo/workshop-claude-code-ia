// Ejercicio 1.4 — Validación, reintentos y bucles de retroalimentación
// El esquema no atrapa errores semánticos. Validamos en código y devolvemos el error AL MODELO
// como tool_result con is_error:true para que se corrija con información concreta.
import { z } from 'zod';
import { client, MODEL, toolUseOf, title, dump, CATEGORIAS } from '../../shared/client.mjs';
import { registrarSolicitud } from './03-structured-output.mjs';

const Schema = z.object({
  categoria: z.enum(CATEGORIAS),
  urgencia: z.enum(['alta', 'media', 'baja']),
  resumen: z.string().max(140),
  periodo_laborado: z.object({ desde: z.string().nullable(), hasta: z.string().nullable() }).nullable().optional(),
  peticiones_adicionales: z.array(z.string()),
  categoria_detalle: z.string().nullable().optional(),
}).superRefine((v, ctx) => {
  // Reglas SEMÁNTICAS que el esquema JSON no puede expresar:
  if (v.categoria === 'otro' && !v.categoria_detalle)
    ctx.addIssue({ code: 'custom', path: ['categoria_detalle'], message: 'categoria="otro" exige categoria_detalle' });
  const p = v.periodo_laborado;
  if (p?.desde && p?.hasta && p.desde > p.hasta)
    ctx.addIssue({ code: 'custom', path: ['periodo_laborado'], message: `desde (${p.desde}) es posterior a hasta (${p.hasta})` });
});

const texto = process.argv[2] ?? 'Trabajé en la oficina de Quetzaltenango de 2022 a 2018 (me equivoqué de orden, perdón). Necesito la constancia.';
const messages = [{ role: 'user', content: `Clasifica y registra:\n\n${texto}` }];

for (let intento = 1; intento <= 3; intento++) {
  const r = await client.messages.create({
    model: MODEL, max_tokens: 4096, tools: [registrarSolicitud],
    tool_choice: { type: 'tool', name: 'registrar_solicitud' }, messages,
  });
  const tu = toolUseOf(r);
  const res = Schema.safeParse(tu.input);
  title(`Intento ${intento}`);
  dump('input', tu.input);
  if (res.success) { console.log('✅ válido'); process.exit(0); }

  const errores = res.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  console.log('❌', errores);
  // Retroalimentación: el modelo ve SU intento + el error específico
  messages.push({ role: 'assistant', content: r.content });
  messages.push({
    role: 'user',
    content: [{ type: 'tool_result', tool_use_id: tu.id, is_error: true,
      content: `Validación falló: ${errores}. Corrige SOLO eso y vuelve a llamar la herramienta. Si el dato es ambiguo, usa null en vez de adivinar.` }],
  });
}
console.log('⛔ Agotados los reintentos → escalar a revisión humana (ver 1.7).');
console.log('\n📌 Los reintentos NO sirven si la información simplemente no está en el texto: ahí el campo debe ser nullable.');
