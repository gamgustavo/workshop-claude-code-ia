// Despliegue manual a Amplify sin GitHub: node scripts/deploy-manual.mjs <appId> [branch]
// Requiere AWS CLI y credenciales en el entorno (AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY/AWS_REGION).
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const [appId, branch = 'main'] = process.argv.slice(2);
if (!appId) { console.error('Uso: node scripts/deploy-manual.mjs <appId> [branch]'); process.exit(1); }
if (!existsSync('dist')) { console.error('Falta dist/: ejecuta npm run build'); process.exit(1); }

const aws = (...a) => execFileSync('aws', [...a, '--output', 'json'], { encoding: 'utf8' });

// 1) Empaquetar dist/ en un zip (Python es el zipeador más portable entre Windows/macOS/Linux)
execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['-c',
  "import shutil;shutil.make_archive('dist-deploy','zip','dist')"], { stdio: 'inherit' });

// 2) Pedir URL de subida, subir, iniciar
const dep = JSON.parse(aws('amplify', 'create-deployment', '--app-id', appId, '--branch-name', branch));
const res = await fetch(dep.zipUploadUrl, { method: 'PUT', body: readFileSync('dist-deploy.zip'), headers: { 'content-type': 'application/zip' } });
if (!res.ok) { console.error('Falló la subida', res.status); process.exit(1); }
const start = JSON.parse(aws('amplify', 'start-deployment', '--app-id', appId, '--branch-name', branch, '--job-id', dep.jobId));
console.log('Despliegue iniciado:', start.jobSummary.jobId, start.jobSummary.status);
