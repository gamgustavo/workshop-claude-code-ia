// Hook PreToolUse (Bash): puede BLOQUEAR un comando antes de ejecutarlo.
// Salida con exit code 2 = bloquear y devolver stderr a Claude como explicación.
import { readInput } from './_io.mjs';

const input = await readInput();
const cmd = input.tool_input?.command ?? '';
const peligrosos = [/\brm\s+-(rf|fr)\b/, /git\s+push\s+.*--force/, /curl[^|]*\|\s*(ba)?sh/, /AWS_SECRET_ACCESS_KEY|ANTHROPIC_API_KEY\s*=\s*sk-/];

const hit = peligrosos.find((re) => re.test(cmd));
if (hit) {
  console.error(`⛔ Bloqueado por hook guard-bash: el comando coincide con la política (${hit}). Pide confirmación al usuario o usa una alternativa segura.`);
  process.exit(2);
}
process.exit(0);
