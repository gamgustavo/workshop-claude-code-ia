// Build sin dependencias: site/ + slides/ + participants/ → dist/   (lo ejecuta Amplify con amplify.yml)
import { rmSync, mkdirSync, cpSync, writeFileSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { validateParticipant, loadParticipants } from './validate-participants.mjs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync('site', 'dist', { recursive: true });
cpSync('slides', 'dist/slides', { recursive: true });

// Muro de participantes (solo los válidos; los inválidos hacen fallar el build para que el PR no se despliegue roto)
const participantes = [];
for (const { file, raw } of loadParticipants()) {
  const errs = validateParticipant(file, raw);
  if (errs.length) { console.error(`❌ ${file}: ${errs.join('; ')}`); process.exit(1); }
  participantes.push(JSON.parse(raw));
}
participantes.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
writeFileSync('dist/participants.json', JSON.stringify(participantes, null, 2));

let commit = process.env.AWS_COMMIT_ID ?? '';
if (!commit) { try { commit = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { commit = 'local'; } }
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
writeFileSync('dist/build-info.json', JSON.stringify({
  builtAt: new Date().toISOString(),
  commit: commit.slice(0, 7),
  branch: process.env.AWS_BRANCH ?? 'local',
  version: pkg.version,
  participantes: participantes.length,
}, null, 2));

console.log(`✅ dist/ listo · ${participantes.length} participantes · commit ${commit.slice(0, 7)}`);
