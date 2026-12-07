#!/usr/bin/env node
// Servidor MCP de SOLO LECTURA sobre la base de solicitudes (SQLite).
// Ejercicio 2.4: lo usa tanto Claude Code (vía .mcp.json) como el cliente de 04-mcp-client.mjs.
//
// Defensa en profundidad (3 capas de "solo lectura"):
//   1. La BD se abre en modo readOnly.
//   2. Las herramientas exponen consultas ACOTADAS, no SQL libre.
//   3. Los límites (LIMIT) se fuerzan en el servidor, no se confían al modelo.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import { ensureDb } from '../shared/seed-db.mjs';

const db = new DatabaseSync(ensureDb(), { readOnly: true });
const server = new McpServer({ name: 'solicitudes', version: '1.0.0' });

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const fail = (errorCategory, message, isRetryable = false) => ({
  isError: true,
  content: [{ type: 'text', text: JSON.stringify({ errorCategory, isRetryable, message }) }],
});

const CATEGORIAS = ['constancia_laboral', 'nombramiento', 'licencia', 'queja', 'consulta_salario', 'otro'];

server.registerTool(
  'buscar_solicitudes',
  {
    title: 'Buscar solicitudes',
    description:
      'Lista solicitudes ciudadanas filtrando por categoría, urgencia, estado o fecha mínima. ' +
      'Devuelve resumen (id, categoria, urgencia, fecha, extracto). Para el texto completo usa obtener_solicitud.',
    inputSchema: {
      categoria: z.enum(CATEGORIAS).optional(),
      urgencia: z.enum(['alta', 'media', 'baja']).optional(),
      estado: z.enum(['abierta', 'cerrada']).optional(),
      desde: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe('YYYY-MM-DD'),
      limite: z.number().int().min(1).max(50).default(20),
    },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  async ({ categoria, urgencia, estado, desde, limite }) => {
    const where = [], args = [];
    for (const [col, v] of [['categoria', categoria], ['urgencia', urgencia], ['estado', estado]]) if (v) { where.push(`${col} = ?`); args.push(v); }
    if (desde) { where.push('fecha >= ?'); args.push(desde); }
    const rows = db.prepare(
      `SELECT id, categoria, urgencia, fecha, estado, substr(texto,1,100) AS extracto FROM solicitudes
       ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY fecha DESC LIMIT ?`,
    ).all(...args, Math.min(limite ?? 20, 50));
    return ok({ total: rows.length, solicitudes: rows });
  },
);

server.registerTool(
  'obtener_solicitud',
  {
    title: 'Obtener solicitud',
    description: 'Devuelve UNA solicitud completa por id exacto (SOL-<número>).',
    inputSchema: { id: z.string().regex(/^SOL-\d+$/, 'Formato esperado: SOL-123') },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  async ({ id }) => {
    const row = db.prepare('SELECT * FROM solicitudes WHERE id = ?').get(id);
    return row ? ok(row) : fail('not_found', `No existe la solicitud ${id}. Usa buscar_solicitudes para ver ids válidos.`);
  },
);

server.registerTool(
  'estadisticas',
  {
    title: 'Estadísticas',
    description: 'Conteos agregados de solicitudes agrupados por categoria, urgencia o estado.',
    inputSchema: { agrupar_por: z.enum(['categoria', 'urgencia', 'estado']) },
    annotations: { readOnlyHint: true, idempotentHint: true },
  },
  async ({ agrupar_por }) => {
    // agrupar_por viene de un enum validado → seguro interpolarlo como identificador
    return ok(db.prepare(`SELECT ${agrupar_por} AS grupo, COUNT(*) AS total FROM solicitudes GROUP BY ${agrupar_por} ORDER BY total DESC`).all());
  },
);

// Recurso MCP: datos que el cliente puede adjuntar como contexto (no los invoca el modelo)
server.registerResource(
  'esquema',
  'solicitudes://esquema',
  { title: 'Esquema de la BD', description: 'Columnas de la tabla solicitudes', mimeType: 'text/plain' },
  async (uri) => ({ contents: [{ uri: uri.href, text: 'solicitudes(id, canal, fecha, texto, categoria, urgencia, estado)' }] }),
);

await server.connect(new StdioServerTransport());
// Importante: en servidores stdio NUNCA uses console.log (corrompe el protocolo). Usa console.error para logs.
console.error('[solicitudes-mcp] listo (solo lectura)');
