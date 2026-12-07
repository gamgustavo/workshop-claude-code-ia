// Motor de presentaciones: lee window.DECK = { session, title, slides:[...] } y renderiza.
// Teclas: ← → / espacio · Inicio/Fin · F pantalla completa · O vista general · imprimir (Ctrl+P) = PDF
(function () {
  const D = window.DECK;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // **negrita**, `código`, {{cyan}}
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\{\{(.+?)\}\}/g, '<span class="cy">$1</span>');
  // Un arreglo dentro de la lista = sub-lista del elemento anterior
  const list = (items) => '<ul>' + items.map((it, i) => {
    if (Array.isArray(it)) return '';
    const next = items[i + 1];
    const sub = Array.isArray(next) ? '<ul>' + next.map((x) => `<li>${inline(x)}</li>`).join('') + '</ul>' : '';
    return `<li>${inline(it)}${sub}</li>`;
  }).join('') + '</ul>';
  const code = (c) => '<pre>' + esc(c).replace(/(^|\n)(\/\/.*|#.*)/g, '$1<span class="c">$2</span>') + '</pre>';

  const chrome = `<div class="org">ITZ Data · ${esc(D.session)}</div><div class="logo"><b>ITZ</b><i>data</i></div>`;
  const head = (s) => `${s.kicker ? `<div class="kicker">${inline(s.kicker)}</div>` : ''}<h2>${inline(s.title)}</h2><div class="bar"></div>`;
  const note = (s) => (s.note ? `<div class="note">${inline(s.note)}</div>` : '');

  const R = {
    cover: (s) => `<div class="org">ITZ Data</div><div class="logo"><b>ITZ</b><i>data</i></div><div class="wrapc"><h1>${inline(s.title)}</h1><div class="sub">${inline(s.sub || '')}</div><div class="bar"></div></div>`,
    section: (s) => `${chrome}<div class="big"><div class="n">${esc(s.n)}</div><h1>${inline(s.title)}</h1><div class="min">${inline(s.min || '')}</div></div>`,
    bullets: (s) => `${chrome}${head(s)}<div class="body">${list(s.items)}</div>${note(s)}`,
    code: (s) => `${chrome}${head(s)}${code(s.code)}${note(s)}`,
    table: (s) => `${chrome}${head(s)}<table><tr>${s.head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr>${s.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</table>${note(s)}`,
    cols: (s) => `${chrome}${head(s)}<div class="cols">${[s.left, s.right].map((c) => `<div class="col ${c.cls || ''}"><h3>${inline(c.h)}</h3><div class="body">${c.code ? code(c.code) : list(c.items)}</div></div>`).join('')}</div>${note(s)}`,
    flow: (s) => `${chrome}${head(s)}<div class="flow ${s.vertical ? 'vertical' : ''}">${s.steps.map((st, i) => `${i ? '<div class="arrow">→</div>' : ''}<div class="step"><b>${inline(st[0])}</b>${inline(st[1] || '')}</div>`).join('')}</div>${note(s)}`,
    lab: (s) => `${chrome}<div class="lab"><span class="tag">🧪 EJERCICIO ${esc(s.id)} · ${esc(s.min || '')}</span><h2>${inline(s.title)}</h2><div class="goal">${inline(s.goal)}</div><div class="row">${s.cmd ? `<div><div class="lbl">EJECUTA</div>${code(s.cmd)}</div>` : ''}${s.prompt ? `<div><div class="lbl">PROMPT PARA CLAUDE CODE</div>${code(s.prompt)}</div>` : ''}</div></div>${note({ note: s.note || (/^\d/.test(s.id) ? `Para avanzar: escribe {{/ejercicio ${s.id}}} en Claude Code · al terminar, {{/siguiente}}` : '') })}`,
    close: (s) => `${chrome}${head(s)}<div class="body">${list(s.items)}</div>${note(s)}`,
  };

  document.title = `${D.title} · ITZ Data`;
  const stage = document.getElementById('stage');
  stage.innerHTML = D.slides.map((s, i) => `<section class="slide ${s.t === 'cover' ? 'cover' : ''} ${s.t === 'section' ? 'section' : ''}" data-i="${i}">${R[s.t](s)}<div class="num">${i + 1} / ${D.slides.length}</div></section>`).join('');
  const slides = [...stage.children];

  let cur = Math.min(Math.max(parseInt(location.hash.slice(1) || '1', 10) - 1, 0), slides.length - 1);
  const hud = document.querySelector('#hud div');
  function go(n) {
    cur = Math.min(Math.max(n, 0), slides.length - 1);
    slides.forEach((el, i) => el.classList.toggle('on', i === cur));
    hud.style.width = `${((cur + 1) / slides.length) * 100}%`;
    history.replaceState(null, '', `#${cur + 1}`);
  }
  function fit() {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `scale(${k})`;
  }
  addEventListener('resize', fit); fit(); go(cur);

  addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
    else if (e.key.toLowerCase() === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    else if (e.key.toLowerCase() === 'o' || e.key === 'Escape') document.body.classList.toggle('overview', e.key.toLowerCase() === 'o' ? undefined : false);
  });
  stage.addEventListener('click', (e) => {
    const sl = e.target.closest('.slide');
    if (document.body.classList.contains('overview')) { document.body.classList.remove('overview'); go(+sl.dataset.i); fit(); }
    else if (e.clientX > innerWidth / 2) go(cur + 1); else go(cur - 1);
  });
  // gestos táctiles
  let x0 = null;
  addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; });
  addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });
})();
