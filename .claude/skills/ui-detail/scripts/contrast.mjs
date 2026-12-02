#!/usr/bin/env node
// 토큰 짝 대비 계산 — Docs/ui-visual-guide.md 1-4 · .claude/skills/ui-detail/SKILL.md
//
// 쓰는 법 (프로젝트 루트에서):
//   node .claude/skills/ui-detail/scripts/contrast.mjs --pairs "fg-default/bg-surface:text, color-brand/bg-surface:ui" [--tokens <파일·폴더>]... [--out 보고서.md]
//   node .claude/skills/ui-detail/scripts/contrast.mjs --pairs-file pairs.json      // [{ "fg": "...", "bg": "...", "use": "text|large|ui", "label": "..." }]
//   node .claude/skills/ui-detail/scripts/contrast.mjs --auto                         // 글자 계열 토큰 × 바탕 계열 토큰 전부 (훑어보기)
//
// 짝 쓰는 법: <앞 토큰>/<뒤 토큰>:<쓰임>. 토큰 이름은 -- 를 빼도 된다. #hex 를 직접 줘도 된다 (대조용).
// 쓰임: text = 본문 글자 4.5 : 1 · large = 큰 글자(24px 이상 보통 · 18.66px 이상 굵게) 3 : 1 · ui = 부품 경계 · 아이콘 · 포커스 3 : 1
// 투명도가 있는 색(rgba · #RRGGBBAA)은 뒤 색 위에 합성해서 잰다.
// 종료 코드: 짝 모드에서 기준 미달이 있으면 1.

import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const multi = (n) => argv.flatMap((a, i) => (a === n ? [argv[i + 1]] : []));

let tokenSources = multi('--tokens');
if (tokenSources.length === 0) tokenSources = [path.join('app', 'node_modules', '@seed-design', 'css'), path.join('app', 'src', 'styles')];

function walk(p, acc = []) {
  if (!fs.existsSync(p)) return acc;
  const st = fs.statSync(p);
  if (st.isFile()) { if (p.endsWith('.css')) acc.push(p); return acc; }
  for (const n of fs.readdirSync(p)) if (!n.startsWith('.')) walk(path.join(p, n), acc);
  return acc;
}
const files = tokenSources.flatMap((t) => walk(t));
if (files.length === 0) { console.error('토큰 파일을 찾지 못했다. --tokens 로 지정한다.'); process.exit(2); }

// 정의 모으기 (나중 정의가 앞을 덮는다 — :root 기본값 기준. 다크 모드 등 선택자별 값은 따로 보지 않는다)
const defs = new Map();
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of text.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+)/g)) if (!defs.has(m[1])) defs.set(m[1], m[2].trim());
}

function resolve(v, depth = 0) {
  if (depth > 20) return null;
  v = v.trim();
  const m = v.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/);
  if (m) return defs.has(m[1]) ? resolve(defs.get(m[1]), depth + 1) : m[2] ? resolve(m[2], depth + 1) : null;
  return v;
}
function parseColor(v) {
  if (!v) return null;
  let m = v.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }
  m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  if (/^white$/i.test(v)) return { r: 255, g: 255, b: 255, a: 1 };
  if (/^black$/i.test(v)) return { r: 0, g: 0, b: 0, a: 1 };
  return null;
}
const tokenName = (s) => (s.startsWith('#') ? s : s.startsWith('--') ? s : `--${s}`);
function colorOf(name) {
  const raw = name.startsWith('#') ? name : resolve(`var(${tokenName(name)})`);
  return { raw, c: parseColor(raw) };
}
const lin = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
const lum = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const over = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
function ratio(fg, bg) {
  const solidBg = bg.a < 1 ? over(bg, { r: 255, g: 255, b: 255, a: 1 }) : bg;
  const f = fg.a < 1 ? over(fg, solidBg) : fg;
  const a = lum(f), b = lum(solidBg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
const NEED = { text: 4.5, large: 3, ui: 3 };

// 짝 모으기
let pairs = [];
if (opt('--pairs')) {
  pairs = opt('--pairs').split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const [pair, use = 'text'] = s.split(':');
    const [fg, bg] = pair.split('/').map((x) => x.trim());
    return { fg, bg, use: use.trim() };
  });
}
if (opt('--pairs-file')) pairs = pairs.concat(JSON.parse(fs.readFileSync(opt('--pairs-file'), 'utf8')));
const auto = argv.includes('--auto');
if (auto) {
  const names = [...defs.keys()].filter((k) => parseColor(resolve(defs.get(k))));
  const fgs = names.filter((k) => /(^|-)(fg|text|font|on)(-|$)/.test(k));
  const bgs = names.filter((k) => /(^|-)(bg|surface|page|inset|background)(-|$)/.test(k));
  for (const f of fgs) for (const b of bgs) pairs.push({ fg: f, bg: b, use: 'text', auto: true });
}
if (pairs.length === 0) { console.error('짝이 없다. --pairs · --pairs-file · --auto 중 하나를 준다.'); process.exit(2); }

const rows = [];
let fails = 0;
for (const p of pairs) {
  const F = colorOf(p.fg), B = colorOf(p.bg);
  if (!F.c || !B.c) { rows.push({ ...p, r: null, note: `색을 못 읽음 (${p.fg}=${F.raw ?? '정의 없음'} · ${p.bg}=${B.raw ?? '정의 없음'})` }); if (!p.auto) fails++; continue; }
  const r = ratio(F.c, B.c);
  const need = NEED[p.use] ?? 4.5;
  const ok = r >= need;
  if (!ok && !p.auto) fails++;
  rows.push({ ...p, r, need, ok, note: `${F.raw} / ${B.raw}` });
}

const out = [
  '# 대비 계산',
  '',
  `- 시각: ${new Date().toISOString()}`,
  `- 토큰 원본: 파일 ${files.length}개 · 정의 ${defs.size}개 (:root 기본값 기준)`,
  `- 기준: text 4.5 : 1 · large 3 : 1 · ui 3 : 1 (WCAG 2.x AA)`,
  `- 결과: 짝 ${rows.length}개 · 미달 **${rows.filter((x) => x.ok === false || x.r === null).length}개**${auto ? ' (자동 짝은 훑어보기용 — 실제로 쓰는 짝만 판정에 쓴다)' : ''}`,
  '',
  '| 앞 (글자 · 부품) | 뒤 (바탕) | 쓰임 | 대비 | 기준 | 판정 | 값 |',
  '|---|---|---|---|---|---|---|',
  ...rows.map((x) => `| ${x.label ? `${x.label} — ` : ''}${x.fg} | ${x.bg} | ${x.use} | ${x.r === null ? '—' : x.r.toFixed(2)} | ${x.need ?? '—'} | ${x.r === null ? '확인 못 함' : x.ok ? '통과' : '**미달**'} | ${x.note} |`),
  '',
];
const report = out.join('\n') + '\n';
if (opt('--out')) { fs.mkdirSync(path.dirname(opt('--out')), { recursive: true }); fs.writeFileSync(opt('--out'), report); }
process.stdout.write(report);
process.exit(fails > 0 ? 1 : 0);
