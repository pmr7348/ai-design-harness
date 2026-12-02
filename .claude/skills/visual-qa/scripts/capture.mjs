#!/usr/bin/env node
// W8 자가 시각검수 캡처 — harness/workflow.md W8 · .claude/skills/visual-qa/SKILL.md
//
// 쓰는 법 (프로젝트 루트에서):
//   node .claude/skills/visual-qa/scripts/capture.mjs <capture.json> [--app-dir app]
//
// 하는 일:
//   - 촬영(shot)마다 새 브라우저 창(컨텍스트)을 연다 — 낡은 화면을 보지 않게 (W8 1번)
//   - 폭마다 캡처: NN-<이름>-<폭>.png · 움직임은 NN-<이름>-<폭>-t<ms>.png
//   - 움직임 줄이기 · WebGL 끔 · 키보드 포커스 · 호버 · 펼침 같은 상태를 설정 파일로 재현
//   - 3D 캔버스가 실제로 그려졌는지(빈 화면이 아닌지) 판정
//   - 콘솔 오류 · 경고 · 하이드레이션 경고를 모아 _capture-log.md 로 남김
//
// Playwright는 앱 폴더(--app-dir, 기본 app)에서 찾는다. 없으면:
//   cd app && npm i -D playwright && npx playwright install chromium

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// ---------- 인자 ----------
const argv = process.argv.slice(2);
const configPath = argv.find((a) => !a.startsWith('--'));
const appDirIdx = argv.indexOf('--app-dir');
const appDir = appDirIdx >= 0 ? argv[appDirIdx + 1] : 'app';

if (!configPath) {
  console.error('사용법: node capture.mjs <capture.json> [--app-dir app]');
  process.exit(2);
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const baseUrl = (config.baseUrl || 'http://localhost:5173').replace(/\/$/, '');
const screen = config.screen || 'screen';
const outDir = config.outDir || path.join('_workspace', 'outputs', screen);
const defaultWidths = config.widths || [360, 390, 1440];
const scale = config.scale || 1;
fs.mkdirSync(outDir, { recursive: true });

// ---------- Playwright 찾기 ----------
function loadPlaywright() {
  const tries = [
    path.resolve(appDir, 'package.json'),
    path.resolve(process.cwd(), 'package.json'),
    import.meta.url,
  ];
  for (const from of tries) {
    try {
      return createRequire(from)('playwright');
    } catch {
      /* 다음 후보 */
    }
  }
  console.error(
    `Playwright를 찾지 못했다. 앱 폴더에서 설치:\n  cd ${appDir} && npm i -D playwright && npx playwright install chromium`
  );
  process.exit(2);
}
const { chromium } = loadPlaywright();

// ---------- 도움 함수 ----------
const pad = (n) => String(n).padStart(2, '0');
const heightFor = (w) => (config.heights && config.heights[w]) || (w < 768 ? 844 : 900);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HYDRATION = /hydrat|did not match|server rendered HTML|Text content does not match/i;

// WebGL을 끄는 스크립트 — 3D 실패 경로 확인용 (harness/stacks.md 3-3)
const DISABLE_WEBGL = `
  (() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (/webgl/i.test(String(type))) return null;
      return orig.call(this, type, ...rest);
    };
  })();
`;

// 모바일 폭(터치)에서는 click 을 tap 으로 — 실제 기기처럼 눌러야 터치 뒤 호버 잔상(V-STA-02)이 캡처에 드러난다
async function runAction(page, a, touch = false) {
  if (a.tap) return page.tap(a.tap);
  if (a.click) return touch ? page.tap(a.click) : page.click(a.click);
  if (a.hover) return page.hover(a.hover);
  if (a.focus) return page.focus(a.focus);
  if (a.fill) return page.fill(a.fill[0], a.fill[1]);
  if (a.press) return page.keyboard.press(a.press);
  if (a.tab) {
    for (let i = 0; i < a.tab; i++) await page.keyboard.press('Tab');
    return;
  }
  if (a.scrollTo) {
    return page.locator(a.scrollTo).first().scrollIntoViewIfNeeded();
  }
  if (typeof a.scrollY === 'number') {
    return page.evaluate((y) => window.scrollTo(0, y), a.scrollY);
  }
  if (a.waitFor) return page.waitForSelector(a.waitFor, { state: 'visible' });
  if (typeof a.wait === 'number') return sleep(a.wait);
  throw new Error(`모르는 동작: ${JSON.stringify(a)}`);
}

// 캔버스가 실제로 그려졌는가 — 화면에 합성된 결과(요소 캡처)의 밝기 흩어짐으로 판정
async function canvasDrawn(page, selector) {
  const el = page.locator(selector).first();
  if ((await el.count()) === 0) return { state: 'missing', note: `캔버스 없음 (${selector})` };
  const buf = await el.screenshot();
  const b64 = buf.toString('base64');
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = Math.min(img.width, 200);
    c.height = Math.min(img.height, 200);
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const { data: px } = ctx.getImageData(0, 0, c.width, c.height);
    let sum = 0;
    let sq = 0;
    let n = 0;
    for (let i = 0; i < px.length; i += 16) {
      const l = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
      sum += l;
      sq += l * l;
      n++;
    }
    const mean = sum / n;
    const sd = Math.sqrt(Math.max(0, sq / n - mean * mean));
    // 페이지 바탕 밝기 (투명 캔버스는 바탕색으로 보인다)
    let bgL = 255;
    for (const el of [document.body, document.documentElement]) {
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (m && (m[3] === undefined || Number(m[3]) > 0)) {
        bgL = 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
        break;
      }
    }
    const stat = `밝기 평균 ${mean.toFixed(1)} · 흩어짐 ${sd.toFixed(1)} · 바탕 ${bgL.toFixed(1)}`;
    if (sd >= 2) return { state: 'drawn', note: stat };
    if (Math.abs(mean - bgL) < 8) return { state: 'blank', note: stat };
    return { state: 'flat', note: stat };
  }, b64);
}

// Playwright 오류에서 원인 줄을 뽑는다 (첫 줄은 「Timeout」뿐이라 이유가 안 보인다)
function reasonOf(e) {
  // eslint-disable-next-line no-control-regex
  const lines = String(e.message || e).replace(/\x1b\[[0-9;]*m/g, '').split('\n').map((s) => s.trim()).filter(Boolean);
  const why = [...lines].reverse().find((l) => /intercepts pointer|not visible|not stable|outside of the viewport|waiting for locator|resolved to/i.test(l));
  return [lines[0], why].filter(Boolean).join(' — ').slice(0, 240);
}

// ---------- 촬영 ----------
const log = [];
const consoleIssues = [];
const browser = await chromium.launch();

try {
  for (let i = 0; i < config.shots.length; i++) {
    const shot = config.shots[i];
    const nn = pad(i + 1);
    const widths = shot.widths || defaultWidths;

    for (const w of widths) {
      const mobile = w < 768;
      const context = await browser.newContext({
        viewport: { width: w, height: shot.height || heightFor(w) },
        deviceScaleFactor: scale,
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: shot.reducedMotion ? 'reduce' : 'no-preference',
        colorScheme: shot.colorScheme || config.colorScheme || 'light',
        locale: config.locale || 'ko-KR',
      });
      if (shot.disableWebGL) await context.addInitScript(DISABLE_WEBGL);
      const page = await context.newPage();
      page.setDefaultTimeout(config.timeout || 10000);

      page.on('console', (m) => {
        if (m.type() === 'error' || m.type() === 'warning') {
          consoleIssues.push({
            shot: `${nn}-${shot.name}-${w}`,
            type: HYDRATION.test(m.text()) ? 'hydration' : m.type(),
            text: m.text().slice(0, 300),
          });
        }
      });
      page.on('pageerror', (e) =>
        consoleIssues.push({ shot: `${nn}-${shot.name}-${w}`, type: 'pageerror', text: String(e).slice(0, 300) })
      );

      const url = baseUrl + (shot.path || config.path || '/');
      const base = `${nn}-${shot.name}-${w}`;
      const row = { file: '', url, note: '' };

      try {
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts && document.fonts.ready);
        if (shot.waitFor) await page.waitForSelector(shot.waitFor, { state: 'visible' });
        if (typeof shot.scrollY === 'number') await page.evaluate((y) => window.scrollTo(0, y), shot.scrollY);
        await sleep(shot.wait ?? 300);

        const actions = shot.actions || [];
        for (const a of actions) await runAction(page, a, mobile);

        const target = shot.clip ? page.locator(shot.clip).first() : page;
        const opts = shot.clip ? {} : { fullPage: shot.fullPage !== false };

        // 전체 길이 캡처에서는 고정 · 붙박이 요소가 중간에 찍혀 내용을 가린다 → 숨긴다 (keepFixed: true 로 끔)
        // 고정 요소 자체는 화면 한 장 캡처(fullPage: false)로 따로 본다
        let hiddenFixed = 0;
        if (opts.fullPage && !shot.keepFixed && !(Array.isArray(shot.frames) && shot.frames.length)) {
          hiddenFixed = await page.evaluate(() => {
            let n = 0;
            for (const el of document.querySelectorAll('body *')) {
              const pos = getComputedStyle(el).position;
              if (pos === 'fixed' || pos === 'sticky') {
                el.setAttribute('data-capture-hidden', '');
                el.style.setProperty('visibility', 'hidden', 'important');
                n++;
              }
            }
            return n;
          });
        }

        if (Array.isArray(shot.frames) && shot.frames.length) {
          // 움직임: 마지막 동작 직후부터 시작 · 중간 · 끝 (캡처 자체에 수십 ms가 걸려 시각은 근사값)
          const t0 = Date.now();
          const files = [];
          for (const t of shot.frames) {
            const wait = t - (Date.now() - t0);
            if (wait > 0) await sleep(wait);
            const f = path.join(outDir, `${base}-t${t}.png`);
            await target.screenshot({ ...opts, fullPage: false, path: f });
            files.push(path.basename(f));
          }
          row.file = files.join(' · ');
        } else {
          const f = path.join(outDir, `${base}.png`);
          await target.screenshot({ ...opts, path: f });
          row.file = path.basename(f);
        }

        if (shot.canvas) {
          const r = await canvasDrawn(page, shot.canvas);
          const label = {
            drawn: '캔버스 그려짐',
            flat: '캔버스가 한 가지 색뿐 — 직접 보고 판정',
            blank: shot.disableWebGL
              ? '**캔버스 비었음 — WebGL 끔에서는 정지 렌더가 보여야 한다**'
              : '**캔버스 비었음 — 통과 아님**',
          }[r.state] || `**${r.note}**`;
          row.note = `${label} (${r.note})`;
        }
        const flags = [
          hiddenFixed > 0 && `고정 요소 ${hiddenFixed}개 숨김 (화면 한 장 캡처로 따로 볼 것)`,
          shot.reducedMotion && '움직임 줄이기',
          shot.disableWebGL && 'WebGL 끔',
          mobile && '모바일(터치 · 호버 없음)',
        ].filter(Boolean);
        if (flags.length) row.note = [flags.join(' · '), row.note].filter(Boolean).join(' / ');
      } catch (e) {
        row.file = `${base} — 실패`;
        row.note = `**촬영 실패:** ${reasonOf(e)}`;
      }

      log.push(row);
      await context.close();
    }
  }
} finally {
  await browser.close();
}

// ---------- 기록 ----------
const lines = [
  `# 캡처 기록 — ${screen}`,
  '',
  `- 시각: ${new Date().toISOString()}`,
  `- 주소: ${baseUrl}`,
  `- 설정: ${configPath}`,
  '- 다음: 아래 파일을 **Read로 한 장씩 직접 보고** W8 체크리스트를 판정한다. 이 기록만으로 통과시키지 않는다.',
  '',
  '| 파일 | 주소 | 메모 |',
  '|---|---|---|',
  ...log.map((r) => `| ${r.file} | ${r.url} | ${r.note} |`),
  '',
  '## 콘솔 오류 · 경고',
  '',
];
if (consoleIssues.length === 0) {
  lines.push('없음');
} else {
  lines.push('| 촬영 | 종류 | 내용 |', '|---|---|---|');
  for (const c of consoleIssues) lines.push(`| ${c.shot} | ${c.type} | ${c.text.replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`);
}
fs.writeFileSync(path.join(outDir, '_capture-log.md'), lines.join('\n') + '\n');

// W8 판정 기록 틀 — 없을 때만 만든다 (있으면 덮어쓰지 않는다). 칸은 캡처를 직접 보고 채운다
const checkFile = path.join(outDir, '_w8-check.md');
if (!fs.existsSync(checkFile)) {
  const items = ['주인공', '색 채운 버튼', '넘침', '간격 위계', '같은 부품', '하드코딩 (token-check)', '고지', '진입 경로',
    '접근성 (대비 — contrast 스크립트)', '시각 디테일 (D1 ~ D10 · ui-visual-guide 13장)', '상호작용 상태', '움직임', '프로젝트 원칙', '스택'];
  const tpl = [
    `## ${screen} W8 자가 시각검수 — ${new Date().toISOString().slice(0, 10)}`,
    `캡처: ${log.length}건 (본 것: __장) · 기록: _capture-log.md · 콘솔: 오류 ${consoleIssues.length}건`,
    '',
    '> 이 틀은 캡처 스크립트가 만들었다. **모든 캡처를 Read로 직접 본 뒤** 판정 칸을 채운다. 「판정 필요」가 남아 있으면 W9로 가지 않는다.',
    '',
    '| # | 항목 (workflow.md W8) | 판정 | 근거 캡처 · 보이는 것 |',
    '|---|---|---|---|',
    ...items.map((t, i) => `| ${i + 1} | ${t} | 판정 필요 | |`),
    '',
    '시각 디테일 D1 ~ D10: (항목마다)',
    '확인 못 함: ',
    '고친 것: ',
    'W9로 넘길 것: 캡처 폴더 · 확인 못 함 · token-check · 대비 결과',
  ];
  fs.writeFileSync(checkFile, tpl.join('\n') + '\n');
}

const failed = log.filter((r) => /실패|비었음|캔버스 없음/.test(r.note)).length;
const hydration = consoleIssues.filter((c) => c.type === 'hydration').length;
console.log(
  `캡처 ${log.length}건 · 실패 · 빈 캔버스 ${failed}건 · 콘솔 ${consoleIssues.length}건 (하이드레이션 ${hydration}) → ${path.join(outDir, '_capture-log.md')}`
);
process.exit(failed > 0 ? 1 : 0);
