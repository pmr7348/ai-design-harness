---
name: visual-qa
description: 하네스 W8 자가 시각검수를 실행한다. 화면 · 상태 · 상호작용 · 움직임 · 3D 촬영 목록(capture.json)을 쓰고, 캡처 스크립트로 폭별 캡처 · 움직임 프레임 · 움직임 줄이기 · WebGL 끔 · 빈 캔버스 판정 · 콘솔(하이드레이션) 기록을 한 번에 뽑은 뒤, 캡처를 한 장씩 직접 보고 W8 체크리스트 1 ~ 14를 판정한다. "W8 해줘", "캡처 떠줘", "시각검수", "화면 띄워서 봐줘", "스크린샷 찍어서 확인", "캡처 다시" 같은 요청이나 W7 구현이 끝났을 때 쓴다.
---

# 자가 시각검수 (W8)

코드를 읽는 리뷰어는 픽셀을 못 본다. 시각 판정은 여기서 **눈으로** 끝낸다. 정본은 `harness/workflow.md` W8이고, 이 스킬은 **빠짐없이 찍고 · 직접 보고 · 판정을 남기는 순서**를 정한다.

캡처 스크립트: `.claude/skills/visual-qa/scripts/capture.mjs` (Playwright · 앱 폴더에서 찾는다).

## 준비

1. 개발 서버를 띄운다 (`harness/stacks.md` 1장 — `vite-react` 5173 · `nextjs` 3000). 백그라운드로 띄우고 주소가 응답하는지 확인한다.
2. Playwright가 없으면 앱 폴더에 설치한다: `cd app && npm i -D playwright && npx playwright install chromium`.
3. 읽는다: 시각 명세 `Docs/visual-spec/<화면>.md` (상태 · 상호작용 · 움직임 섹션) · profile 9장(캡처 폭) · 10장(스택) · 7-3(넘기는 값).

## 1. 촬영 목록 쓰기 — `_workspace/outputs/<화면>/capture.json`

시각 명세에서 **찍어야 할 것을 전부** 옮긴다. 빠진 촬영은 W8 미통과다.

| 명세에 있는 것 | 촬영 |
|---|---|
| 화면 기본 · 스크롤 위치 | `default` (전체 길이) · `scrolled` (`scrollY`) |
| 상태: 로딩 · 비어 있음 · 오류 · 완료 | 상태마다 하나 — 상태를 여는 주소 · 질의(`?state=empty` 등)나 동작으로 |
| 펼침 메뉴 · 대화창 · 떠 있는 버튼 펼침 | `actions` 에 `click` |
| 상호작용 상태 (누를 수 있는 부품마다) | 호버(데스크톱 폭만) · 포커스(`tab`) · 눌림 · 선택 · 비활성 · 진행 중 — `clip` 으로 부품만 잘라도 된다 |
| 움직임 (명세의 M1 ~ M4마다) | `frames: [0, 중간, 끝]` — 끝은 명세의 duration 토큰 값보다 조금 뒤 |
| 움직임 줄이기 | `reducedMotion: true` — 연출이 있는 화면은 꼭 |
| 3D 장면 (`harness/stacks.md` 3-3) | `canvas` 셀렉터로 그려짐 판정 · `disableWebGL: true` 로 실패 경로 · 스크롤 장면은 `scrollY` 세 곳 |
| 진입 경로 (W8 6번) | 앞 화면에서 `click` 으로 들어오는 촬영 하나 — URL 직접 진입만으로 끝내지 않는다 |

```json
{
  "baseUrl": "http://localhost:5173",
  "screen": "detail",
  "widths": [360, 390, 1440],
  "shots": [
    { "name": "default", "path": "/items/1" },
    { "name": "scrolled", "path": "/items/1", "scrollY": 900 },
    { "name": "empty", "path": "/items/1?state=empty", "widths": [390] },
    { "name": "cta-hover", "path": "/items/1", "widths": [1440], "actions": [{ "hover": "[data-qa=cta]" }], "clip": "[data-qa=cta]" },
    { "name": "cta-focus", "path": "/items/1", "widths": [1440], "actions": [{ "tab": 4 }], "fullPage": false },
    { "name": "menu-open", "path": "/items/1", "widths": [390], "actions": [{ "click": "[aria-label='메뉴 열기']" }], "frames": [0, 150, 400] },
    { "name": "reduced", "path": "/items/1", "widths": [390], "reducedMotion": true },
    { "name": "scene", "path": "/", "widths": [390, 1440], "canvas": "canvas", "wait": 1500 },
    { "name": "scene-no-webgl", "path": "/", "widths": [390], "disableWebGL": true, "canvas": "canvas" },
    { "name": "entry-from-list", "path": "/items", "widths": [390], "scrollY": 600, "actions": [{ "click": "[data-qa=item-card] >> nth=0" }, { "wait": 600 }] }
  ]
}
```

**촬영 칸 설명**

| 칸 | 뜻 |
|---|---|
| `path` | 주소 (baseUrl 뒤) |
| `widths` | 이 촬영의 폭 (없으면 전체 `widths`) · 768 미만은 터치 · 호버 없음으로 연다 |
| `actions` | 차례로: `click`(768 미만 폭은 자동으로 터치 `tap`) · `tap` · `hover` · `focus` · `tab`(횟수) · `press`(키) · `fill`([셀렉터, 글]) · `scrollTo`(셀렉터) · `scrollY` · `waitFor`(셀렉터) · `wait`(ms) |
| `frames` | 마지막 동작 직후 시각(ms)마다 한 장 — 움직임 시작 · 중간 · 끝 (캡처에 수십 ms가 걸려 근사값) |
| `clip` | 이 셀렉터 부품만 캡처 |
| `fullPage` | 기본 전체 길이. `false` 면 화면 한 장 |
| `reducedMotion` · `disableWebGL` · `colorScheme` | 움직임 줄이기 · WebGL 끔 · 다크 모드 |
| `canvas` | 이 캔버스가 실제로 그려졌는지 판정 |
| `waitFor` · `wait` · `scrollY` | 찍기 전 기다림 · 스크롤 |

- 셀렉터는 `data-qa` 속성이나 `aria-label` 을 쓴다 (클래스 이름은 CSS 모듈이 바꾼다). 구현(W7)에서 주요 부품에 `data-qa` 를 달아 둔다.
- 평소에는 profile 9장 폭 중 데스크톱 · 모바일 두 폭만, 회차 마지막에 전체 폭 (workflow.md 「효율 운영」). 상호작용 · 움직임 촬영은 줄이지 않는다.

## 2. 찍기

```bash
node .claude/skills/visual-qa/scripts/capture.mjs _workspace/outputs/<화면>/capture.json --app-dir app
```

- 결과: `_workspace/outputs/<화면>/NN-<이름>-<폭>.png` (움직임은 `-t<ms>`) + `_capture-log.md` (파일 · 메모 · 콘솔 오류 · 하이드레이션 경고) + **`_w8-check.md` 판정 틀** (없을 때만 만든다 — 4단계에서 채운다. 「판정 필요」가 남으면 W9로 가지 않는다).
- **전체 길이 캡처는 고정 · 붙박이 요소(고정 머리 · 하단 바 · 떠 있는 버튼)를 숨기고 찍는다** — 안 그러면 중간에 찍혀 내용을 가린다. 고정 요소는 `fullPage: false` 촬영(화면 위 · 맨 아래)으로 따로 본다. 숨기지 않으려면 촬영에 `"keepFixed": true`.
- 가로 넘침 줄(칩 줄 등) 안 부품의 포커스는 `clip` 을 **부품이 아니라 줄 전체**로 찍는다 — 링이 줄에 잘리는지 봐야 한다 (V-STA-03 · V-MIS-21).
- 모바일 폭 촬영의 `click` 은 터치로 누른다. 누른 뒤 호버 바탕이 남아 보이면 V-STA-02 위반이다 (캡처 탓이 아니다).
- `clip` 촬영은 그 부품이 실제로 화면에 보이는 상태여야 한다. 고정 요소 아래 깔리는 부품은 `scrollTo` 로 먼저 화면 가운데로 옮긴다 (검증 테스트에서 입력 칸 clip이 하단 버튼에 가려 찍혔다).
- 종료 코드 1 = 촬영 실패 · 빈 캔버스 · 캔버스 없음이 있다. **고치거나 이유를 적기 전에는 W9로 가지 않는다.**
- 「촬영 실패」의 이유 줄을 읽는다: `intercepts pointer events`(다른 요소가 덮음 — 실제 버그일 수 있다) · `waiting for locator`(셀렉터가 틀렸거나 부품이 없음).

## 3. 직접 보기 — 한 장씩 `Read`

- `_capture-log.md` 는 목록일 뿐이다. **모든 png를 `Read` 로 연다.** 열지 않은 캡처로 판정하지 않는다.
- 장마다 먼저 **보이는 것**을 한 줄로 적고, 판정은 그 다음에.
- 움직임 프레임은 세 장을 나란히 보고: 방향 · 레이아웃 밀림 · 중간 모습이 명세와 같은가. 속도 · 끊김 느낌은 정지 캡처로 알 수 없다 → 직접 조작해 보지 못했으면 「확인 못 함」.
- 캔버스 「한 가지 색뿐」은 직접 보고 판정한다 (하늘 · 바탕만 그려진 것인지, 모델이 안 실린 것인지).
- 실측이 명세와 어긋나면 먼저 측정 환경(토큰 이름 정의 · 폰트 로드)을 의심한다 (workflow.md W8).

## 4. 판정 — `_workspace/outputs/<화면>/_w8-check.md`

```markdown
## <화면> W8 자가 시각검수 — YYYY-MM-DD
캡처: n장 (본 것 n장) · 기록: _capture-log.md · 콘솔: 오류 n · 하이드레이션 n

| # | 항목 (workflow.md W8) | 판정 | 근거 캡처 · 보이는 것 |
|---|---|---|---|
| 1 | 주인공 | 통과 · 미달 | 01-default-390 — … |
| … | … | … | … |
| 14 | 스택 | 통과 · 미달 · 해당 없음 | … |

시각 디테일 D1 ~ D10: D1 통과 · D2 미달(03-…: 제목 마지막 줄 한 글자) · …
확인 못 함: <움직임 · 상태 — 이유>
고친 것: <W8 안에서 고친 것 · 다시 찍은 캡처>
W9로 넘길 것: 캡처 폴더 · 확인 못 함 목록 · token-check 결과
```

- 14항목 **전부** 판정한다. 미달이 있으면 W7로 돌아가 고치고 그 촬영만 다시 찍는다 (`shots` 를 줄인 사본으로).
- 체크리스트 6번(하드코딩)은 `token-check` 스킬 결과로 판정한다.
- 체크리스트 10번(시각 디테일)은 `ui-detail` 스킬 B 모드로 본다 — 흐리게 · 회색조 · 측정 + `Docs/ui-visual-guide.md` 13장 흔한 실수.

## 지킬 것

- 새 창에서 찍는다 (스크립트가 촬영마다 새 컨텍스트를 연다). 낡은 화면 캡처를 재사용하지 않는다.
- 캡처를 보지 않고 「됐다」고 쓰지 않는다. 보지 못한 것은 「확인 못 함」.
- 촬영 목록에서 상태 · 상호작용 · 움직임을 빼서 통과시키지 않는다.
- `_workspace/outputs/<화면>/` 밖에 캡처를 두지 않는다.
