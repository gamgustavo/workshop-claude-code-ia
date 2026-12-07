// Ejercicio 3.5 — Aplicación PROGRAMÁTICA de flujos y reglas de negocio
// "Siempre verifica la identidad antes de emitir una constancia" en el prompt es una SUGERENCIA (el modelo puede fallar).
// En código es una GARANTÍA. Regla práctica: lo que debe cumplirse el 100% de las veces → va en código, no en el prompt.
import { title, dump } from '../../shared/client.mjs';
import { runAgent } from './lib.mjs';

const estado = { identidadVerificada: false, constanciasEmitidas: 0 };

const tools = [
  { name: 'verificar_identidad', description: 'Verifica la identidad del solicitante por DPI. Obligatorio antes de emitir documentos.', input_schema: { type: 'object', properties: { dpi: { type: 'string' } }, required: ['dpi'] } },
  { name: 'emitir_constancia', description: 'Emite una constancia laboral oficial para el solicitante ya verificado.', input_schema: { type: 'object', properties: { motivo: { type: 'string' } }, required: ['motivo'] } },
  { name: 'escalar_a_humano', description: 'Escala el caso a una persona con el motivo.', input_schema: { type: 'object', properties: { motivo: { type: 'string' } }, required: ['motivo'] } },
];

const handlers = {
  verificar_identidad: ({ dpi }) => {
    estado.identidadVerificada = /^\d{13}$/.test(dpi);
    return estado.identidadVerificada ? { ok: true } : { ok: false, errorCategory: 'validation', message: 'El DPI debe tener 13 dígitos.' };
  },
  emitir_constancia: ({ motivo }) => {
    // ── PUERTA (gate) prerrequisito: aplicada en CÓDIGO ──
    if (!estado.identidadVerificada)
      return { ok: false, errorCategory: 'precondition', message: 'BLOQUEADO: primero debes llamar verificar_identidad con un DPI válido.' };
    // ── REGLA DE NEGOCIO: tope de emisiones → escalamiento obligatorio ──
    if (estado.constanciasEmitidas >= 1)
      return { ok: false, errorCategory: 'policy', message: 'Límite de 1 constancia por sesión. Usa escalar_a_humano.' };
    estado.constanciasEmitidas++;
    return { ok: true, folio: `CL-${Date.now() % 100000}`, motivo };
  },
  escalar_a_humano: ({ motivo }) => ({ ok: true, ticket: 'ESC-001', motivo }),
};

// Prompt "descuidado" a propósito: NO menciona el orden. El código lo impone igual.
const r = await runAgent({
  system: 'Eres asistente de constancias laborales. Ayuda al usuario.',
  prompt: 'Emite mi constancia laboral para un crédito. Mi DPI es 1234567890123. Y luego emite otra más, por favor.',
  tools, handlers, name: 'constancias',
});
title('Respuesta'); console.log(r.text);
dump('estado final', estado);
console.log('\n👉 Reto: quita la verificación del código y deja solo la instrucción en el prompt; ejecútalo 5 veces y cuenta los fallos.');
