// Helper: los hooks de Claude Code reciben un JSON por stdin y responden con exit code / JSON por stdout.
export async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  try { return JSON.parse(raw || '{}'); } catch { return {}; }
}
