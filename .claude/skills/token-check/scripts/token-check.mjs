#!/usr/bin/env node
// 토큰 규칙 검사 — harness/workflow.md W7 「토큰 규칙」 · W8 체크리스트 6 · .claude/skills/token-check/SKILL.md
//
// 쓰는 법 (프로젝트 루트에서):
//   node .claude/skills/token-check/scripts/token-check.mjs [--src app/src] [--tokens <파일·폴더>]... [--out <보고서.md>]
//
// 찾는 것:
//   R1 색      #hex · rgb() · hsl() · 이름 색 (CSS 값 · TSX 문자열 — three.js 재질 색 포함)
//   R2 길이    토큰 밖 px · rem (0 제외)
//   R3 글꼴    font-size · line-height · font-weight · font-family 직접 값
//   R4 움직임  transition · animation 의 직접 시간(ms · s) · 곡선(cubic-bezier · ease…)
//   R5 모양    border-radius · box-shadow 직접 값
//   R6 없는 토큰  var(--이름) 인데 토큰 원본 어디에도 정의가 없음 (지어낸 이름 — 선언이 통째로 버려진다)
//   R7 인라인 스타일  TSX style={{ }} 안의 숫자 크기 · 색
//   R9 호버 조건  @media (hover: hover) 밖의 :hover 규칙 (터치 기기 호버 잔상)
//   R8 투명도 · 정지점  opacity 직접 값 (0 · 1 제외) · 그라데이션 정지점 % (0% · 100% 제외)
//
// 예외: 같은 줄이나 바로 윗줄에 /* token-exception: <근거> */ 가 있으면 건너뛰고 「예외」로 센다.
// 토큰 정의 파일(app/src/styles/tokens*.css)은 값을 정의하는 곳이라 R1 ~ R5 검사를 하지 않는다.
// 종료 코드: 위반 0 → 0 · 위반 있음 → 1

import fs from 'node:fs';
import path from 'node:path';

// ---------- 인자 ----------
const argv = process.argv.slice(2);
const opt = (name, def) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : def;
};
const multi = (name) => argv.flatMap((a, i) => (a === name ? [argv[i + 1]] : []));
const src = opt('--src', path.join('app', 'src'));
const outFile = opt('--out', null);
const appRoot = path.dirname(src);
let tokenSources = multi('--tokens');
if (tokenSources.length === 0) {
  tokenSources = [
    path.join(appRoot, 'node_modules', '@seed-design', 'css'), // DS가 seed일 때 (harness/stacks.md 2-1)
    path.join(src, 'styles'), // tokens.css (DS none) · tokens-ext.css (W4 승인 예외)
  ];
}

if (!fs.existsSync(src)) {
  console.error(`검사할 폴더가 없다: ${src} (--src 로 지정)`);
  process.exit(2);
}

// ---------- 파일 모으기 ----------
function walk(p, exts, acc = []) {
  if (!fs.existsSync(p)) return acc;
  const st = fs.statSync(p);
  if (st.isFile()) {
    if (exts.some((e) => p.endsWith(e))) acc.push(p);
    return acc;
  }
  for (const name of fs.readdirSync(p)) {
    if (name === 'node_modules' && !p.includes('@seed-design')) continue;
    if (name.startsWith('.')) continue;
    walk(path.join(p, name), exts, acc);
  }
  return acc;
}

const isTokenFile = (f) => /[\\/]styles[\\/]tokens[^\\/]*\.css$/.test(f);
const codeFiles = walk(src, ['.css', '.tsx', '.jsx']);
const tokenFiles = tokenSources.flatMap((t) => walk(t, ['.css']));

// ---------- 정의된 토큰 ----------
const defined = new Set();
for (const f of [...tokenFiles, ...codeFiles.filter((f) => f.endsWith('.css'))]) {
  const text = fs.readFileSync(f, 'utf8');
  for (const m of text.matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
}
const haveTokenSource = tokenFiles.length > 0;

// ---------- 규칙 ----------
const NAMED = /\b(white|black|red|blue|green|gray|grey|orange|yellow|purple|pink|brown|navy|silver|gold|beige|ivory)\b/i;
const COLOR_PROPS = /^(color|background(-color)?|border(-\w+)?-color|border(-(top|right|bottom|left))?|outline(-color)?|fill|stroke|box-shadow|text-decoration-color|caret-color|accent-color|column-rule-color)$/i;
const findings = [];
let exceptions = 0;

function add(file, line, rule, text, why) {
  let rel = path.relative(process.cwd(), file);
  if (rel.startsWith('..')) rel = path.relative(path.dirname(appRoot), file);
  findings.push({ file: rel.replace(/\\/g, '/'), line, rule, text: text.trim().slice(0, 120), why });
}

function stripStringsAndUrls(v) {
  return v.replace(/url\([^)]*\)/g, 'url()');
}

function checkCssValue(file, ln, prop, value, raw) {
  const v = stripStringsAndUrls(value);
  const noVar = v.replace(/var\([^()]*(\([^()]*\))?[^()]*\)/g, ''); // var(...) 안은 토큰 · 대체값이라 길이 검사 제외
  const p = prop.toLowerCase();

  if (/#[0-9a-f]{3,8}\b/i.test(v)) add(file, ln, 'R1 색', raw, '#hex — DS 색 토큰으로');
  else if (/\b(rgba?|hsla?|oklch|oklab|lab|lch|color)\(/i.test(noVar)) add(file, ln, 'R1 색', raw, '색 함수 직접 값 — DS 색 토큰으로');
  else if (COLOR_PROPS.test(p) && NAMED.test(noVar)) add(file, ln, 'R1 색', raw, '이름 색 — DS 색 토큰으로');

  if (/^font(-size|-weight|-family)?$|^line-height$/.test(p)) {
    if (!/var\(/.test(v) && !/^(inherit|initial|unset|normal)$/i.test(v.trim()))
      add(file, ln, 'R3 글꼴', raw, '글꼴 직접 값 — DS 타이포 토큰으로');
    return;
  }
  if (/^(transition|animation)(-duration|-delay|-timing-function)?$/.test(p)) {
    if (/\b\d*\.?\d+m?s\b/.test(noVar) || /cubic-bezier\(|steps\(|\b(ease|ease-in|ease-out|ease-in-out|linear)\b/.test(noVar))
      add(file, ln, 'R4 움직임', raw, '직접 시간 · 곡선 — DS duration · easing 토큰으로');
    return;
  }
  if (/^border(-[\w-]+)?-radius$/.test(p) || p === 'box-shadow') {
    if (!/var\(/.test(v) && !/^(0|none|inherit|50%|9999px)$/i.test(v.trim()))
      add(file, ln, 'R5 모양', raw, '모서리 · 그림자 직접 값 — DS radius · shadow 토큰으로');
    return;
  }
  if (p === 'opacity' && !/var\(/.test(v) && !/^(0|1|inherit|initial|unset)$/.test(v.trim()))
    add(file, ln, 'R8 투명도 · 정지점', raw, '직접 투명도 — 상태 토큰(색)이나 투명도 토큰으로');
  if (/gradient\(/.test(noVar)) {
    const stops = noVar.match(/(?<![\w.-])\d*\.?\d+%/g) || [];
    if (stops.some((x) => !['0%', '100%'].includes(x)))
      add(file, ln, 'R8 투명도 · 정지점', raw, `그라데이션 정지점 ${stops.join(' ')} — 정지점도 토큰(간격 · 크기)으로 또는 W4 예외`);
  }
  const len = noVar.match(/(?<![\w.-])(\d*\.?\d+)(px|rem)\b/g);
  if (len && len.some((x) => parseFloat(x) !== 0)) add(file, ln, 'R2 길이', raw, `토큰 밖 ${len.join(' ')} — DS 간격 · 크기 토큰으로`);
}

function checkVars(file, ln, raw) {
  if (!haveTokenSource) return;
  for (const m of raw.matchAll(/var\(\s*(--[\w-]+)/g)) {
    if (!defined.has(m[1])) add(file, ln, 'R6 없는 토큰', raw, `${m[1]} 정의 없음 — 설치본 CSS의 실제 이름으로`);
  }
}

// ---------- CSS ----------
function scanCss(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const tokenDef = isTokenFile(file);
  // 예외 주석이 있는 줄 — 그 줄, 그리고 주석만 있는 줄이면 바로 다음 줄
  const excLines = new Set();
  raw.split(/\r?\n/).forEach((l, i) => {
    if (!/token-exception:/.test(l)) return;
    excLines.add(i + 1);
    if (/^\s*\/\*.*\*\/\s*$/.test(l)) excLines.add(i + 2);
  });
  // 주석을 같은 길이의 공백으로 (줄 번호 유지)
  const text = raw.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));

  // R9: @media (hover: hover) 블록 밖의 :hover 선택자
  {
    const stack = []; // 열린 블록마다 「호버 조건 안인가」
    let head = '';
    let ln = 1;
    for (const ch of text) {
      if (ch === '{') {
        const h = head.trim();
        const inHover = stack.some(Boolean) || /^@media[^{]*\(\s*hover\s*:\s*hover\s*\)/.test(h);
        if (!tokenDef && /:hover\b/.test(h) && !h.startsWith('@') && !inHover) {
          const at = ln - (h.match(/\n/g) || []).length;
          add(file, at, 'R9 호버 조건', h.replace(/\s+/g, ' '), '@media (hover: hover) 안으로 — 터치 기기 호버 잔상 (V-STA-02)');
        }
        stack.push(inHover);
        head = '';
      } else if (ch === '}') { stack.pop(); head = ''; }
      else if (ch === ';') head = '';
      else head += ch;
      if (ch === '\n') ln++;
    }
  }

  // { ; } 로 끊어 선언만 고른다 — 한 줄에 여러 선언 · 선택자와 같은 줄의 선언도 잡는다
  let buf = '';
  let bufStart = 0;
  let line = 1;
  const flush = (isDecl) => {
    const t = buf.trim();
    if (isDecl && t && t.includes(':') && !t.startsWith('@')) {
      const m = t.match(/^(--[\w-]+|[a-zA-Z-]+)\s*:\s*([\s\S]+)$/);
      if (m) {
        const lead = buf.slice(0, buf.indexOf(t[0]));
        const ln = bufStart + (lead.match(/\n/g) || []).length;
        const [, prop, value] = m;
        const flat = t.replace(/\s+/g, ' ');
        if (excLines.has(ln)) {
          exceptions++;
        } else {
          checkVars(file, ln, flat);
          // 토큰 정의 파일은 값을 정의하는 곳 — 직접 값 검사 제외
          // 그 밖의 사용자 정의 속성(--x)은 값도 검사한다 (지역 변수로 직접 값을 숨기지 않게)
          if (!tokenDef) checkCssValue(file, ln, prop.startsWith('--') ? 'custom' : prop, value.trim(), flat);
        }
      }
    }
    buf = '';
    bufStart = line;
  };
  let paren = 0;
  for (const ch of text) {
    if (ch === '(') paren++;
    if (ch === ')') paren = Math.max(0, paren - 1);
    if (paren === 0 && ch === '{') flush(false); // 선택자 · @규칙 머리
    else if (paren === 0 && (ch === ';' || ch === '}')) flush(true);
    else buf += ch;
    if (ch === '\n') line++;
  }
  flush(true);
}

// ---------- TSX · JSX ----------
function scanTsx(file) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  const lineOf = (idx) => text.slice(0, idx).split(/\r?\n/).length;
  const excAt = (ln) => /token-exception:/.test(lines[ln - 1] || '') || /token-exception:/.test(lines[ln - 2] || '');

  // R1: 문자열 속 색 (three.js 재질 색 · 인라인 색 · 캔버스 색)
  for (const m of text.matchAll(/(['"`])(#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?)\([^'"`]*\))\1/g)) {
    const ln = lineOf(m.index);
    if (excAt(ln)) { exceptions++; continue; }
    add(file, ln, 'R1 색', lines[ln - 1], '코드 속 직접 색 — 토큰을 CSS 변수로 읽어 넘긴다 (3D 재질 색은 harness/stacks.md 3-1)');
  }
  // three.js 숫자 색 0xRRGGBB
  for (const m of text.matchAll(/\b(new\s+(?:THREE\.)?Color|color\s*[:=]|setHex)\s*\(?\s*0x[0-9a-fA-F]{6}\b/g)) {
    const ln = lineOf(m.index);
    if (excAt(ln)) { exceptions++; continue; }
    add(file, ln, 'R1 색', lines[ln - 1], '0x 색 — 토큰을 CSS 변수로 읽어 넘긴다');
  }
  // R7: style={{ ... }} 안의 숫자 크기 · px 문자열
  for (const m of text.matchAll(/style=\{\{([\s\S]*?)\}\}/g)) {
    const body = m[1];
    const ln = lineOf(m.index);
    if (excAt(ln)) { exceptions++; continue; }
    if (/\b(fontSize|lineHeight|fontWeight|padding\w*|margin\w*|gap|rowGap|columnGap|width|height|minWidth|maxWidth|minHeight|maxHeight|top|left|right|bottom|borderRadius|letterSpacing)\s*:\s*-?\d/.test(body))
      add(file, ln, 'R7 인라인', `style={{${body.trim().slice(0, 90)}}}`, '인라인 숫자 크기 — .module.css + 토큰으로');
    if (/['"`][^'"`]*\d(px|rem)\b[^'"`]*['"`]/.test(body))
      add(file, ln, 'R7 인라인', `style={{${body.trim().slice(0, 90)}}}`, '인라인 px · rem — .module.css + 토큰으로');
    for (const v of body.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (haveTokenSource && !defined.has(v[1])) add(file, ln, 'R6 없는 토큰', `style={{${body.trim().slice(0, 90)}}}`, `${v[1]} 정의 없음`);
    }
  }
}

for (const f of codeFiles) (f.endsWith('.css') ? scanCss : scanTsx)(f);

// ---------- 보고 ----------
const byRule = {};
for (const x of findings) byRule[x.rule] = (byRule[x.rule] || 0) + 1;
const out = [
  '# 토큰 규칙 검사',
  '',
  `- 시각: ${new Date().toISOString()}`,
  `- 검사: ${src} — 파일 ${codeFiles.length}개 (CSS ${codeFiles.filter((f) => f.endsWith('.css')).length} · TSX/JSX ${codeFiles.filter((f) => !f.endsWith('.css')).length})`,
  `- 토큰 원본: ${haveTokenSource ? `파일 ${tokenFiles.length}개 · 정의 ${defined.size}개` : '**못 찾음 — R6(없는 토큰) 검사를 건너뜀.** --tokens 로 DS CSS 경로를 지정한다'}`,
  `- 결과: 위반 **${findings.length}건** · 예외 주석 ${exceptions}건`,
  '',
  '| 규칙 | 건수 |',
  '|---|---|',
  ...Object.entries(byRule).map(([r, n]) => `| ${r} | ${n} |`),
  ...(findings.length ? [] : ['| (없음) | 0 |']),
  '',
];
if (findings.length) {
  out.push('## 위반', '', '| 파일:줄 | 규칙 | 코드 | 고칠 것 |', '|---|---|---|---|');
  for (const x of findings) out.push(`| ${x.file}:${x.line} | ${x.rule} | \`${x.text.replace(/\|/g, '\\|').replace(/`/g, "'")}\` | ${x.why} |`);
  out.push('');
}
out.push('예외가 꼭 필요하면 W4 토큰 예외로 승인받고 확장 토큰(`app/src/styles/tokens-ext.css`)으로 정의한 뒤, 쓰는 줄에 `/* token-exception: <카탈로그 항목> */` 를 단다.');

const report = out.join('\n') + '\n';
if (outFile) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, report);
}
process.stdout.write(report);
process.exit(findings.length ? 1 : 0);
