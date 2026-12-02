# 기술 스택 — 선택지와 켜지는 규칙

> 판: 1판 (2026-11-29)
> 쓰는 곳: `harness/workflow.md` W0(고르기) · W3 · W6 · W7 · W8. 프로젝트의 선택은 `Docs/project-profile.md` 10장에 적는다.
> 이 문서는 **선택에 따라 달라지는 것만** 적는다. 단계 · 게이트 · 원칙은 workflow.md가 정본이다.
> 선택을 바꾸면 project-profile 10장 · 그 개정 이력을 고치고, 이미 끝난 화면은 W7부터 다시 본다.

---

## 0. 한눈에

| 축 | 선택지 | 기본값 | 이 문서 |
|---|---|---|---|
| 프레임워크 | `vite-react` · `nextjs` | `vite-react` | 1장 |
| 디자인 시스템 (DS) | `seed` · `<다른 DS>` · `none` | `seed` | 2장 |
| 3D | `none` · `three` · `r3f` | `none` | 3장 |

세 축은 서로 독립이다. 예: `nextjs` + `seed` + `r3f`.

공통 (어느 선택이나): TypeScript · 앱은 `app/` · 공통 데이터는 `app/src/data/` 한 곳 · Custom 컴포넌트는 `app/src/components/custom/<Name>/` · 확장 토큰은 `app/src/styles/tokens-ext.css` 한 곳(접두어는 profile 10장).

---

## 1. 프레임워크

### 1-1. `vite-react` (기본)

| 항목 | 기준 |
|---|---|
| 만들기 | `npm create vite@latest app -- --template react-ts` |
| 라우팅 | `react-router` (화면 키 = 경로 하나) |
| 화면 파일 | `app/src/pages/<화면>/` · 화면 CSS는 `*.module.css` |
| 이미지 · 글꼴 | `app/public/` 에 두고 앱이 직접 싣는다 (기기 설치 글꼴에 기대지 않는다) |
| 개발 서버 | `npm run dev` (기본 5173) — W8 캡처 주소 |
| 빌드 확인 | `npm run build` 통과가 W7 끝 조건 |

### 1-2. `nextjs` (App Router)

| 항목 | 기준 |
|---|---|
| 만들기 | `npx create-next-app@latest app --ts --app --src-dir --no-tailwind --eslint` |
| 라우팅 | `app/src/app/<경로>/page.tsx` · 공통 영역은 `layout.tsx` · 없는 페이지는 `not-found.tsx` · 로딩 · 오류는 `loading.tsx` · `error.tsx` |
| 서버 · 클라이언트 | **기본은 서버 컴포넌트.** 상태 · 이벤트 · 브라우저 API · DS 상호작용 부품을 쓰는 파일만 맨 위에 `'use client'`. 클라이언트 경계는 잎(작은 부품)에 둔다 — 화면 전체를 클라이언트로 만들지 않는다 |
| DS 불러오기 | DS CSS는 루트 `layout.tsx`에서 한 번 import. DS React 부품이 클라이언트 전용이면 얇은 `'use client'` 재export 파일(`app/src/components/ds.ts`)을 거쳐 쓴다 |
| 이미지 | `next/image` · 비율을 `width` · `height` 또는 `fill` + 부모 비율로 고정 (레이아웃 밀림 0) |
| 글꼴 | `next/font/local` 로 자체 호스팅 · CSS 변수로 DS 글꼴 토큰에 연결 |
| 메타 · 공유 | 화면마다 `metadata` (제목 · 설명 · 공유 이미지). 공유 링크로 바로 들어오는 화면은 필수 |
| 데이터 | `app/src/data/` 는 서버 · 클라이언트 양쪽에서 읽을 수 있는 순수 TS (브라우저 API 금지) |
| 개발 서버 | `npm run dev` (기본 3000) |
| 빌드 확인 | `npm run build` 통과 (서버 · 클라이언트 경계 오류 · 하이드레이션 경고 0) |

**W8에서 더 보는 것 (`nextjs`)**
- 브라우저 콘솔에 하이드레이션 경고 0건.
- 새로고침 직후 첫 그림(서버 렌더)과 하이드레이션 뒤가 같은 모양 — 깜빡임 · 레이아웃 밀림 0.
- `not-found` · `loading` · `error` 화면을 각각 한 번 띄워 본다.

---

## 2. 디자인 시스템 (DS)

workflow.md에서 「DS」라고 적은 자리는 아래 선택의 이름으로 읽는다.

### 2-1. `seed` (기본 — 당근 SEED)

| 항목 | 기준 |
|---|---|
| 패키지 | `@seed-design/react` · `@seed-design/css` (설치본이 기준 · 버전은 `app/package.json`) |
| 카탈로그 | `Docs/design-system/seed-catalog.md` — 설치본 export 전수 + `css/recipes/*.css` 에서 만든다. 버전을 올리면 다시 만든다 |
| 「없다」 확인 (W3.5) | `app/node_modules/@seed-design/react` export · `@seed-design/css/recipes/*.css` 를 열어 실제로 그리는 것을 읽는다 |
| 토큰 | 색 `--seed-color-*`(semantic 우선) · 간격 `--seed-dimension-*` · 글꼴 `--seed-font-size-*` · `--seed-line-height-*` · `--seed-font-weight-*` · 모서리 `--seed-radius-*` · 그림자 `--seed-shadow-*` · 시간 `--seed-duration-*` · 곡선 `--seed-timing-function-*` |
| 브레이크포인트 | `@seed-design/css/breakpoints` (sm 480 · md 768 · lg 1280 · xl 1440) — 따로 정하지 않는다 |
| Figma | Figma 노드가 있으면 `seed-figma` MCP: `get_component_info`(어떤 SEED 부품인가) · `retrieve_color_variable_names`(색 변수 이름) |
| 웹사이트에서 흔한 빈자리 | 디스플레이 글자(48px 위) · 섹션 여백(64px 위) · 연출 시간(300ms 위) · 브랜드 색 연결. 전부 **W4 토큰 예외**로 요청하고 승인되면 확장 토큰으로 (카탈로그 3장) |

### 2-2. `<다른 DS>` (예: MUI · Chakra · shadcn/ui · 사내 DS)

W0에서 고르면 아래를 먼저 만든다. 만들기 전에는 W3를 시작하지 않는다.

- `Docs/design-system/<ds>-catalog.md` — seed-catalog.md와 같은 구조 (컴포넌트 · 용도 · variant · 주요 props · 실제로 그리는 것 / 토큰 묶음 · 범위 · 빈자리).
- 토큰 규칙(workflow.md W7 표)의 「써도 되는 것」을 그 DS의 토큰 이름으로 바꿔 이 절에 적는다.
- 「없다」 확인 경로(설치본 소스 · 스타일 파일)를 이 절에 적는다.

### 2-3. `none` (DS 없이)

- W0에서 **토큰 파일을 먼저 만든다**: `app/src/styles/tokens.css` — 색(semantic) · 간격 단계 · 글꼴 단계 · 모서리 · 그림자 · 시간 · 곡선 · 브레이크포인트. 값의 근거를 주석으로 남기고 W4에서 승인받는다.
- W3의 판정은 「토큰 위 기본 부품(`app/src/components/base/`) · 확장 · Custom」으로 읽는다. 기본 부품 목록은 `Docs/design-system/base-catalog.md`.
- 토큰 규칙은 그대로다: 토큰 파일 밖 값 금지.

---

## 3. 3D

3D 장면은 DS 부품이 아니다. **W3에서 항상 Custom**(`app/src/components/custom/<Scene이름>/`)이고, 그 안의 UI(조작 패널 · 버튼 · 글 칸)는 DS 부품을 쓴다.

### 3-1. `three` · `r3f` 공통

| 항목 | 기준 |
|---|---|
| 패키지 | `three` · (`r3f`이면) `@react-three/fiber` · `@react-three/drei` |
| 모델 | glTF / GLB. 원본은 `assets/3d-model-blender/`, 웹용(압축 · 텍스처 줄임)은 `assets/processed/models/` → `app/public/models/`. Draco · Meshopt 압축 여부를 파일 README에 적는다 |
| 불러오기 | **클라이언트에서만, 늦게.** `vite-react`: `React.lazy` + `Suspense`. `nextjs`: `'use client'` 파일 + `next/dynamic(..., { ssr: false })` |
| 첫 그림 | 같은 구도의 **정지 렌더(포스터 이미지)를 먼저** 보이고, 장면이 준비되면 바꾼다. 「불러오는 중」 글자만 두지 않는다 |
| 실패 | WebGL을 못 쓰거나 모델을 못 받으면 정지 렌더 + (연출이면) 연출 표시. 조작 패널은 숨긴다 |
| 움직임 줄이기 | `prefers-reduced-motion` 에서 자동 회전 · 카메라 이동 · 스크롤 연출을 끄고 정지 렌더 또는 마지막 장면 + 글 칸을 모두 펼친다 (빈 스크롤 금지) |
| 스크롤 장면 | 스크롤을 가로채거나 속도를 바꾸지 않는다. 장면 진행은 스크롤 위치에 묶고, 글 칸은 문서 흐름 안에 둔다 |
| 끌기 · 회전 | 세로 스크롤을 막지 않는다 (가로 끌기만 회전 · `touch-action: pan-y`). 키보드로도 조작할 수 있게 버튼을 함께 둔다 |
| 화면 밖 | 화면 밖이면 그리기를 멈춘다 (`IntersectionObserver` · r3f `frameloop="demand"` 또는 `invalidate`) |
| 해상도 | `devicePixelRatio` 상한 2 · 모바일은 1.5 (가정, W6에서 확인) |
| 정리 | 장면을 떠날 때 geometry · material · texture를 dispose |
| 색 · 재질 | 재질 색도 토큰에서 온다: CSS 변수를 `getComputedStyle` 로 읽어 넘긴다. 토큰에 없는 재질 색은 **W4 토큰 예외** |
| 성능 기준 (가정) | 모델 한 장면 합계 압축 후 5MB 이하 · 모바일 중급 기기에서 끊김 없이 · 첫 정지 렌더는 다른 사진과 같은 로딩 규칙 |

### 3-2. 단계별로 더하는 것 (3D가 `none`이 아닐 때)

| 단계 | 더하는 것 |
|---|---|
| W2 | 3D 장면마다: 무슨 일(M2 연결 · M4 연출) · 사용자가 하는 조작 · 정지 렌더 구도 · 실패 · 움직임 줄이기 모습 |
| W3 | 장면 = Custom. 조작 UI는 DS 부품으로 판정 |
| W4 | 재질 색 · 연출 시간 등 토큰 예외를 함께 요청 |
| W6 | 「3D 장면」 섹션: 카메라 구도 · 조작 범위 · 장면 단계(스크롤 위치 ↔ 장면) · 정지 렌더 파일 · 성능 기준 · 실패 · 움직임 줄이기 |
| W7 | 3-1 기준 전부. 포스터 → 장면 교체 시 레이아웃 밀림 0 |
| W8 | 아래 「3D 시각검수」 |
| W9 | designer 리뷰어에 장면 캡처(시작 · 중간 · 끝)와 실패 · 움직임 줄이기 캡처를 넘긴다 |

### 3-3. 3D 시각검수 (W8에 더함)

- **장면이 실제로 그려졌는가:** 캔버스가 빈 화면 · 검은 화면이 아닌지 캡처로 본다. 캡처가 비면 `preserveDrawingBuffer` 를 개발 모드에서만 켜거나 첫 프레임 뒤에 캡처한다. 비어 있는 캡처로 통과시키지 않는다.
- 정지 렌더 → 장면 교체 순간에 밀림 · 깜빡임이 없는가.
- 스크롤 장면: 시작 · 중간 · 끝 세 장.
- WebGL 끈 상태(브라우저 플래그 또는 강제 실패 경로)에서 정지 렌더 + 연출 표시가 나오는가.
- 움직임 줄이기 켠 상태.
- 모바일 폭(390)에서 끌기가 세로 스크롤을 막지 않는가 (직접 조작).

---

## 개정 이력

| 날짜 | 무엇 |
|---|---|
| 2026-11-29 | 1판. 프레임워크(`vite-react` · `nextjs`) · DS(`seed` · 다른 DS · `none`) · 3D(`none` · `three` · `r3f`) 선택지와 단계별 규칙 |
