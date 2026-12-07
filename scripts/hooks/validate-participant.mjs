// Hook PostToolUse (Write|Edit): si Claude editó un archivo de participante, lo valida al instante.
// Si falla, exit 2 → el error vuelve a Claude, que se corrige solo (bucle de retroalimentación, ver sesión 1.4).
import { readInput } from './_io.mjs';
import { readFileSync } from 'node:fs';
import { validateParticipant } from '../validate-participants.mjs';

const input = await readInput();
const file = input.tool_input?.file_path ?? '';
if (!/participants[\\/][^\\/]+\.json$/.test(file) || /[\\/]_/.test(file)) process.exit(0);

const errors = validateParticipant(file.split(/[\\/]/).pop(), readFileSync(file, 'utf8'));
if (errors.length) {
  console.error(`❌ ${file} no es válido:\n- ${errors.join('\n- ')}\nCorrígelo y vuelve a guardar.`);
  process.exit(2);
}
console.log(`✅ ${file} válido`);
