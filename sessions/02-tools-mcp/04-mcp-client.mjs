// Ejercicio 2.4 — Probar el servidor MCP SIN modelo (no necesita API key)
// Útil para depurar: antes de conectar un servidor a Claude, verifica herramientas y errores a mano.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { fileURLToPath } from 'node:url';

const server = fileURLToPath(new URL('../../mcp/solicitudes-server.mjs', import.meta.url));
const client = new Client({ name: 'taller-cliente', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [server] }));

const show = (t, v) => console.log(`\n\x1b[36m━━ ${t} ━━\x1b[0m\n${typeof v === 'string' ? v : JSON.stringify(v, null, 2)}`);

const { tools } = await client.listTools();
show('Herramientas expuestas (lo que ve el modelo)', tools.map((t) => ({ name: t.name, description: t.description, readOnly: t.annotations?.readOnlyHint })));

show('buscar_solicitudes(urgencia=alta)', (await client.callTool({ name: 'buscar_solicitudes', arguments: { urgencia: 'alta' } })).content[0].text);
show('estadisticas(categoria)', (await client.callTool({ name: 'estadisticas', arguments: { agrupar_por: 'categoria' } })).content[0].text);
show('obtener_solicitud(SOL-999) → error estructurado', await client.callTool({ name: 'obtener_solicitud', arguments: { id: 'SOL-999' } }));
show('id con formato inválido → rechazado por el esquema', await client.callTool({ name: 'obtener_solicitud', arguments: { id: "SOL-1'; DROP TABLE solicitudes;--" } }).catch((e) => e.message));

const { resources } = await client.listResources();
show('Recursos', resources);

await client.close();
