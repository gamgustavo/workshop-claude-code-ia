// Ejercicio 3.4b — Lo mismo con el Claude Agent SDK (el mismo motor que Claude Code, como biblioteca)
// El SDK ya implementa el bucle agéntico, herramientas integradas, permisos, subagentes, MCP y sesiones.
// Usa tu autenticación de Claude Code o ANTHROPIC_API_KEY.
import { query } from '@anthropic-ai/claude-agent-sdk';
import { fileURLToPath } from 'node:url';

const mcpServer = fileURLToPath(new URL('../../mcp/solicitudes-server.mjs', import.meta.url));

for await (const msg of query({
  prompt: 'Usa los subagentes para: (1) listar las solicitudes de urgencia alta y (2) dar estadísticas por categoría. Luego resume.',
  options: {
    mcpServers: { solicitudes: { command: process.execPath, args: [mcpServer] } },   // nuestro MCP de la sesión 2
    allowedTools: ['Agent', 'Task', 'mcp__solicitudes__*'],                          // el nombre del tool de subagentes depende de la versión
    agents: {
      'analista-urgencias': {
        description: 'Analiza solicitudes urgentes. Úsalo cuando se pregunte por prioridad o urgencia.',
        prompt: 'Analizas únicamente urgencias. Responde con ≤5 líneas y cita IDs.',
        tools: ['mcp__solicitudes__buscar_solicitudes', 'mcp__solicitudes__obtener_solicitud'],
      },
      'analista-volumen': {
        description: 'Calcula estadísticas y distribución por categoría.',
        prompt: 'Analizas volumen. Responde con ≤5 líneas.',
        tools: ['mcp__solicitudes__estadisticas'],
      },
    },
    maxTurns: 12,
  },
})) {
  if (msg.type === 'assistant') for (const b of msg.message.content) {
    if (b.type === 'tool_use') console.log(`🔧 ${b.name}`, JSON.stringify(b.input).slice(0, 120));
    if (b.type === 'text') console.log('💬', b.text);
  }
  if (msg.type === 'result') console.log(`\n✅ ${msg.subtype} · turnos=${msg.num_turns} · costo≈$${msg.total_cost_usd?.toFixed?.(4)}`);
}
