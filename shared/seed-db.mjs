// Crea shared/data/solicitudes.db (SQLite) a partir del JSON. Se usa en las sesiones 2 y 3.
// Requiere Node >= 22.5 (node:sqlite integrado, sin dependencias nativas).
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
export const DB_PATH = path.join(dir, 'data', 'solicitudes.db');

export function seed() {
  if (existsSync(DB_PATH)) rmSync(DB_PATH);
  const db = new DatabaseSync(DB_PATH);
  db.exec(`CREATE TABLE solicitudes (
    id TEXT PRIMARY KEY, canal TEXT, fecha TEXT, texto TEXT, categoria TEXT, urgencia TEXT, estado TEXT DEFAULT 'abierta'
  )`);
  const ins = db.prepare('INSERT INTO solicitudes (id,canal,fecha,texto,categoria,urgencia) VALUES (?,?,?,?,?,?)');
  for (const s of JSON.parse(readFileSync(path.join(dir, 'data', 'solicitudes.json'), 'utf8')))
    ins.run(s.id, s.canal, s.fecha, s.texto, s.categoria, s.urgencia);
  db.close();
  return DB_PATH;
}

export function ensureDb() {
  if (!existsSync(DB_PATH)) seed();
  return DB_PATH;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('DB creada en', seed());
