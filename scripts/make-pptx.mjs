// Genera slides/pptx/Sesion{1,2,3}.pptx a partir de slides/content/s{1,2,3}.js (misma fuente que las diapositivas HTML).
// Uso:  npm install --no-save pptxgenjs   &&   node scripts/make-pptx.mjs
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const PptxGenJS = require('pptxgenjs');

const BLUE = '213C8E', CYAN = '1EC0F0', WHITE = 'FFFFFF', CODE_BG = '0D1A46', SOFT = 'DFE7FF', TINT = '2C4AA6', MUTED = '9DB2EE';
const FONT = 'Calibri', MONO = 'Courier New';
const X = 0.8, W = 11.73;            // margen izquierdo y ancho útil (pulgadas, lienzo 13.33 × 7.5)

// ── utilidades ──────────────────────────────────────────────────────────────
const loadDeck = (n) => {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(`slides/content/s${n}.js`, 'utf8'), ctx);
  return ctx.window.DECK;
};

/** **negrita**, `código`, {{cyan}}  →  runs de pptxgenjs */
function runs(text, base = {}) {
  const out = [];
  const re = /\*\*(.+?)\*\*|`(.+?)`|\{\{(.+?)\}\}/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), options: { ...base } });
    if (m[1]) out.push({ text: m[1], options: { ...base, bold: true } });
    else if (m[2]) out.push({ text: m[2], options: { ...base, fontFace: MONO, color: CYAN } });
    else out.push({ text: m[3], options: { ...base, color: CYAN, bold: true } });
    last = re.lastIndex;
  }
  if (last < text.length) out.push({ text: text.slice(last), options: { ...base } });
  return out.length ? out : [{ text: '', options: base }];
}

/** Estimación de alto (pulgadas) de un texto con ancho w a tamaño pt */
const estLines = (txt, w, pt, cw = 0.5) => Math.max(1, Math.ceil(txt.replace(/[*`{}]/g, '').length / ((w * 72) / (pt * cw))));
const estHeight = (lines, pt) => (lines * pt * 1.3) / 72;

/** Elige el mayor tamaño (≤ max, ≥ min) con el que la lista cabe en `maxH` */
function fitSize(items, w, maxH, max = 24, min = 16, indent = 0.4) {
  for (let pt = max; pt >= min; pt -= 1) {
    let h = 0;
    items.forEach((it) => {
      const arr = Array.isArray(it) ? it : [it];
      arr.forEach((t) => { h += estHeight(estLines(t, w - indent - 0.1, pt), pt) + (pt * 0.45) / 72; });
    });
    if (h <= maxH) return pt;
  }
  return min;
}

/** Lista con viñetas; un arreglo dentro de la lista es una sub-lista del elemento anterior */
function bulletRuns(items, pt) {
  const arr = [];
  items.forEach((it, i) => {
    const sub = Array.isArray(it);
    (sub ? it : [it]).forEach((t, j, all) => {
      const last = i === items.length - 1 && j === all.length - 1;
      const rs = runs(t, { color: sub ? SOFT : WHITE, fontSize: sub ? pt - 3 : pt, fontFace: FONT });
      rs[0].options = { ...rs[0].options, bullet: sub ? { indent: 22 } : { code: '25A0', indent: 22 }, indentLevel: sub ? 1 : 0, paraSpaceAfter: 8 };
      if (!last) rs[rs.length - 1].options.breakLine = true;
      arr.push(...rs);
    });
  });
  return arr;
}

// ── componentes comunes ────────────────────────────────────────────────────
function header(pres, s, slide) {
  if (s.kicker) slide.addText(s.kicker, { x: X, y: 0.95, w: 8, h: 0.35, fontFace: FONT, fontSize: 16, bold: true, color: CYAN, margin: 0, isTextBox: true });
  slide.addText(runs(s.title, { fontFace: FONT, fontSize: 32, bold: true, color: WHITE }), { x: X, y: 1.3, w: W, h: 1.05, valign: 'top', margin: 0, isTextBox: true });
}
function note(slide, s) {
  if (!s.note) return;
  slide.addShape('roundRect', { x: X, y: 6.3, w: W, h: 0.72, fill: { color: TINT }, line: { color: TINT }, rectRadius: 0.08 });
  slide.addText(runs(s.note, { fontFace: FONT, fontSize: 15, italic: true, color: SOFT }), { x: X + 0.2, y: 6.3, w: W - 0.4, h: 0.72, valign: 'middle', margin: 0, isTextBox: true });
}
function codeBlock(slide, code, { x = X, y, w = W, pt = 16, maxH = 3.8 }) {
  const lines = code.split('\n');
  let size = pt;
  while (size > 11 && estHeight(lines.reduce((a, l) => a + estLines(l || ' ', w - 0.5, size, 0.6), 0), size) + 0.45 > maxH) size--;
  const h = Math.min(maxH, estHeight(lines.reduce((a, l) => a + estLines(l || ' ', w - 0.5, size, 0.6), 0), size) + 0.45);
  slide.addShape('roundRect', { x, y, w, h, fill: { color: CODE_BG }, line: { color: TINT, width: 1 }, rectRadius: 0.1 });
  slide.addText(lines.map((l, i) => ({ text: l || ' ', options: { breakLine: i < lines.length - 1, color: /^\s*(\/\/|#)/.test(l) ? MUTED : 'E6EDFF' } })),
    { x: x + 0.25, y, w: w - 0.5, h, valign: 'middle', fontFace: MONO, fontSize: size, margin: 0, isTextBox: true });
  return y + h;
}

// ── renderizadores por tipo ────────────────────────────────────────────────
const R = {
  cover(pres, s, slide) {
    slide.addText(runs(s.title, { fontFace: FONT, fontSize: 54, bold: true, color: WHITE }), { x: X, y: 3.0, w: W - 1.0, h: 1.9, valign: 'bottom', margin: 0, isTextBox: true });
    slide.addText(s.sub ?? '', { x: X, y: 5.0, w: W, h: 0.5, fontFace: FONT, fontSize: 22, color: SOFT, margin: 0, isTextBox: true });
    slide.addShape('rect', { x: X, y: 5.75, w: 1.7, h: 0.06, fill: { color: CYAN }, line: { color: CYAN } });
  },
  section(pres, s, slide) {
    slide.addText(String(s.n), { x: X, y: 2.0, w: 6, h: 1.8, fontFace: FONT, fontSize: 96, bold: true, color: CYAN, margin: 0, valign: 'bottom', isTextBox: true });
    slide.addText(runs(s.title, { fontFace: FONT, fontSize: 40, bold: true, color: WHITE }), { x: X, y: 3.9, w: W, h: 1.3, valign: 'top', margin: 0, isTextBox: true });
    slide.addText(s.min ?? '', { x: X, y: 5.3, w: W, h: 0.5, fontFace: FONT, fontSize: 20, color: SOFT, margin: 0, isTextBox: true });
  },
  bullets(pres, s, slide) {
    header(pres, s, slide);
    const pt = fitSize(s.items, W, 3.7);
    slide.addText(bulletRuns(s.items, pt), { x: X, y: 2.4, w: W, h: 3.8, valign: 'top', margin: 0, isTextBox: true });
    note(slide, s);
  },
  code(pres, s, slide) { header(pres, s, slide); codeBlock(slide, s.code, { y: 2.4, pt: 17, maxH: 3.7 }); note(slide, s); },
  table(pres, s, slide) {
    header(pres, s, slide);
    const pt = s.rows.length > 4 ? 16 : 18;
    const cell = (t, hd, first) => ({ text: runs(t, { fontFace: FONT, fontSize: pt, bold: hd || first, color: hd ? '0B1B4A' : WHITE }), options: { fill: { color: hd ? CYAN : BLUE }, valign: 'middle', border: [{ type: 'none' }, { type: 'none' }, { pt: 1, color: TINT }, { type: 'none' }], margin: [0.06, 0.12, 0.06, 0.12] } });
    const rows = [s.head.map((h) => cell(h, true)), ...s.rows.map((r) => r.map((c, i) => cell(c, false, i === 0)))];
    const first = Math.min(3.2, W * 0.28);
    const rest = (W - first) / (s.head.length - 1);
    slide.addTable(rows, { x: X, y: 2.4, w: W, colW: [first, ...Array(s.head.length - 1).fill(rest)], fontFace: FONT });
    note(slide, s);
  },
  cols(pres, s, slide) {
    header(pres, s, slide);
    const cw = (W - 0.6) / 2;
    [s.left, s.right].forEach((c, i) => {
      const x = X + i * (cw + 0.6);
      const hc = c.cls === 'bad' ? 'FF9B9B' : c.cls === 'good' ? '7FF0B0' : CYAN;
      slide.addText(c.h, { x, y: 2.4, w: cw, h: 0.5, fontFace: FONT, fontSize: 24, bold: true, color: hc, margin: 0, isTextBox: true });
      if (c.code) codeBlock(slide, c.code, { x, y: 3.0, w: cw, pt: 16, maxH: 3.1 });
      else slide.addText(bulletRuns(c.items, fitSize(c.items, cw, 3.1, 22, 15)), { x, y: 3.0, w: cw, h: 3.2, valign: 'top', margin: 0, isTextBox: true });
    });
    note(slide, s);
  },
  flow(pres, s, slide) {
    header(pres, s, slide);
    const n = s.steps.length, gap = 0.45, bw = (W - gap * (n - 1)) / n;
    s.steps.forEach((st, i) => {
      const x = X + i * (bw + gap);
      slide.addShape('roundRect', { x, y: 2.6, w: bw, h: 3.1, fill: { color: TINT }, line: { color: MUTED, width: 1 }, rectRadius: 0.12 });
      slide.addText([
        { text: st[0], options: { bold: true, color: CYAN, fontSize: n > 3 ? 18 : 20, breakLine: true, paraSpaceAfter: 6 } },
        ...runs(st[1] ?? '', { color: WHITE, fontSize: n > 3 ? 15 : 17 }),
      ], { x: x + 0.15, y: 2.7, w: bw - 0.3, h: 2.9, valign: 'top', align: 'center', fontFace: FONT, margin: 0, isTextBox: true });
      if (i < n - 1) slide.addText('→', { x: x + bw, y: 3.7, w: gap, h: 0.6, align: 'center', fontFace: FONT, fontSize: 28, bold: true, color: CYAN, margin: 0, isTextBox: true });
    });
    note(slide, s);
  },
  lab(pres, s, slide) {
    slide.addShape('roundRect', { x: X, y: 0.95, w: 3.7, h: 0.38, fill: { color: CYAN }, line: { color: CYAN }, rectRadius: 0.19 });
    slide.addText(`EJERCICIO ${s.id} · ${s.min ?? ''}`, { x: X, y: 0.95, w: 3.7, h: 0.38, align: 'center', valign: 'middle', fontFace: FONT, fontSize: 13, bold: true, color: '0B1B4A', margin: 0, isTextBox: true });
    slide.addText(runs(s.title, { fontFace: FONT, fontSize: 32, bold: true, color: WHITE }), { x: X, y: 1.45, w: W, h: 0.6, valign: 'top', margin: 0, isTextBox: true });
    const gp = s.goal.length > 150 ? 17 : 19;
    const gh = estHeight(estLines(s.goal, W, gp), gp) + 0.1;
    slide.addText(runs(s.goal, { fontFace: FONT, fontSize: gp, color: WHITE }), { x: X, y: 2.1, w: W, h: gh, valign: 'top', margin: 0, isTextBox: true });
    let y = 2.1 + gh + 0.2;
    const block = (label, code, maxH) => {
      slide.addText(label, { x: X, y, w: 6, h: 0.3, fontFace: FONT, fontSize: 12, bold: true, color: CYAN, margin: 0, isTextBox: true });
      y = codeBlock(slide, code, { y: y + 0.33, pt: 15, maxH }) + 0.2;
    };
    if (s.cmd) block('EJECUTA EN LA TERMINAL', s.cmd, 1.4);
    if (s.prompt) block('PROMPT PARA CLAUDE CODE', s.prompt, Math.max(1.2, 6.2 - y - 0.33));
    note(slide, s);
  },
};
R.close = R.bullets;

// ── construcción ────────────────────────────────────────────────────────────
mkdirSync('slides/pptx', { recursive: true });
for (const n of [1, 2, 3]) {
  const deck = loadDeck(n);
  const pres = new PptxGenJS();
  pres.layout = 'LAYOUT_WIDE';
  pres.title = deck.title; pres.author = 'ITZ Data'; pres.company = 'ITZ Data';
  const logo = [
    { rect: { x: 11.55, y: 0.38, w: 1.05, h: 0.78, line: { color: WHITE, width: 3 }, fill: { color: BLUE } } },
    { text: { text: [{ text: 'ITZ', options: { fontSize: 22, bold: true, breakLine: true, charSpacing: 2 } }, { text: 'data', options: { fontSize: 15, bold: true } }], options: { x: 11.55, y: 0.38, w: 1.05, h: 0.78, align: 'center', valign: 'middle', color: WHITE, fontFace: FONT, margin: 0 } } },
  ];
  pres.defineSlideMaster({ title: 'ITZ_CONTENT', background: { color: BLUE }, slideNumber: { x: 11.9, y: 7.05, w: 1, h: 0.3, color: MUTED, fontSize: 11, fontFace: FONT, align: 'right' },
    objects: [{ text: { text: `ITZ Data · ${deck.session}`, options: { x: X, y: 0.45, w: 6, h: 0.35, fontFace: FONT, fontSize: 14, color: CYAN, margin: 0 } } }, ...logo] });
  pres.defineSlideMaster({ title: 'ITZ_COVER', background: { color: BLUE },
    objects: [{ text: { text: 'ITZ Data', options: { x: X, y: 0.75, w: 6, h: 0.35, fontFace: FONT, fontSize: 16, color: CYAN, margin: 0 } } }, ...logo] });

  deck.slides.forEach((s) => {
    const slide = pres.addSlide({ masterName: s.t === 'cover' ? 'ITZ_COVER' : 'ITZ_CONTENT' });
    R[s.t](pres, s, slide);
  });
  const file = `slides/pptx/Sesion${n}.pptx`;
  await pres.writeFile({ fileName: file });
  console.log(`✅ ${file} (${deck.slides.length} diapositivas)`);
}
