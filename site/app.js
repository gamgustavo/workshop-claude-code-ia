// Muro de participantes + info de build. Sin frameworks: textContent evita inyección HTML desde los JSON.
const REPO = 'https://github.com/gamgustavo/workshop-claude-code-ia';

document.querySelectorAll('[data-gh]').forEach((a) => { a.href = `${REPO}/tree/main/${a.dataset.gh}`; });

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

fetch('participants.json').then((r) => r.json()).then((list) => {
  const wall = document.getElementById('wall');
  wall.replaceChildren();
  document.getElementById('count').textContent = `· ${list.length}`;
  if (!list.length) { wall.append(el('p', 'empty', 'Aún no hay participantes. ¡Sé el primero en abrir tu PR!')); return; }
  for (const p of list) {
    const card = el('div', 'person');
    card.append(el('div', 'avatar', p.nombre.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()));
    const body = el('div');
    body.append(el('h4', '', p.nombre), el('small', '', p.rol));
    const gh = el('small'); const a = el('a', '', `@${p.github}`); a.href = `https://github.com/${encodeURIComponent(p.github)}`; gh.append(a);
    body.append(gh, el('span', 'tag', p.funcionalidad_favorita), el('p', '', p.mensaje));
    card.append(body);
    wall.append(card);
  }
}).catch(() => { document.getElementById('wall').textContent = 'No se pudo cargar el muro.'; });

fetch('build-info.json').then((r) => r.json()).then((b) => {
  document.getElementById('build').textContent = `build ${b.commit} · ${b.branch} · ${new Date(b.builtAt).toLocaleString('es-GT')}`;
}).catch(() => {});
