---
name: token-check
description: 구현 코드가 토큰 규칙(harness/workflow.md W7)을 지키는지 스크립트로 검사한다 — #hex · 색 함수 · 이름 색 · 토큰 밖 px/rem · 직접 글꼴 값 · 직접 시간/곡선 · 직접 모서리/그림자 · 설치본에 없는 토큰 이름(지어낸 var) · TSX 인라인 스타일 · three.js 재질 직접 색. "토큰 검사", "하드코딩 찾아줘", "토큰 규칙 지켰는지 봐줘", "W7 끝났어", "hex 남았는지" 같은 요청이나 W7 구현 끝 · W8 체크리스트 6번 · W9에 넘기기 전에 쓴다.
---

# 토큰 규칙 검사

「하드코딩 0건」을 눈이 아니라 **기계로** 확인하는 절차다. 규칙의 정본은 `harness/workflow.md` W7 「토큰 규칙」이고, 이 스킬은 **검사를 돌리고 · 결과를 가르고 · 고치는 순서**를 정한다.

스크립트: `.claude/skills/token-check/scripts/token-check.mjs` (Node만 있으면 된다 · 설치 없음).

## 언제

| 때 | 왜 |
|---|---|
| W7 구현을 끝내기 직전 | W7 통과 조건 「하드코딩 값 0」 |
| W8 체크리스트 6번 | 이 결과로 판정한다 |
| W9 리뷰어에게 넘길 때 | 보고서 경로를 `ux-designer` 요청문에 싣는다 |
| W9 뒤 고친 다음 | 회귀 확인 |

## 1. 돌리기

```bash
node .claude/skills/token-check/scripts/token-check.mjs --src app/src --out _workspace/reviews/token-check-<화면>-<YYYYMMDD>.md
```

- 토큰 원본은 기본으로 `app/node_modules/@seed-design/css` (DS `seed`) + `app/src/styles/` (확장 토큰 · DS `none` 의 tokens.css)에서 읽는다.
- DS가 SEED가 아니면 그 DS의 CSS를 넘긴다: `--tokens app/node_modules/<ds>/dist/<파일>.css` (여러 번 쓸 수 있다 · `harness/stacks.md` 2-2에 적은 경로).
- 보고서 머리의 「토큰 원본: 못 찾음」은 R6(없는 토큰) 검사를 못 했다는 뜻이다 — 경로를 고쳐 다시 돌린다. 이 상태로 통과시키지 않는다.

## 2. 무엇을 잡나

| 규칙 | 잡는 것 | 고치는 법 |
|---|---|---|
| R1 색 | `#hex` · `rgb()` · `hsl()` · 이름 색(white 등) · TSX 문자열 색 · three.js `0x` 색 | DS 색 토큰 (semantic 우선). 3D 재질 색은 CSS 변수를 `getComputedStyle` 로 읽어 넘긴다 |
| R2 길이 | `var()` 밖 px · rem (0 제외) — `calc(100% - 24px)` 도 | DS 간격 · 크기 토큰. `calc(100% - var(--…))` |
| R3 글꼴 | font-size · line-height · font-weight · font-family 직접 값 | DS 타이포 토큰 (또는 DS Text 부품) |
| R4 움직임 | transition · animation 의 `200ms` · `ease-in-out` · `cubic-bezier()` | DS duration · easing 토큰 |
| R5 모양 | border-radius · box-shadow 직접 값 (0 · none · 50% 허용) | DS radius · shadow 토큰 |
| R6 없는 토큰 | `var(--이름)` 인데 설치본 · 확장 토큰 어디에도 정의가 없다 | 카탈로그에서 실제 이름을 찾는다. **지어낸 이름은 선언이 통째로 버려져 화면이 조용히 깨진다** |
| R7 인라인 | TSX `style={{ }}` 안의 숫자 크기 · px 문자열 | `.module.css` 로 옮기고 토큰으로 |
| R9 호버 조건 | `@media (hover: hover)` 밖에 있는 `:hover` 규칙 | 호버 규칙을 `@media (hover: hover) { … }` 안으로 (V-STA-02 — 터치 기기 호버 잔상) |
| R8 투명도 · 정지점 | `opacity` 직접 값(0 · 1 제외) · 그라데이션 정지점 %(0% · 100% 제외) | 상태 색 토큰 · 투명도 토큰 · 간격 토큰 정지점, 없으면 W4 예외 |

- 대비(글자 · 부품 경계)는 이 검사가 아니라 `ui-detail` 의 `contrast.mjs` 로 잰다.

검사하지 않는 것: `@media` 같은 @규칙 머리(브레이크포인트는 DS 것을 쓴다 · stacks.md), 토큰 정의 파일(`app/src/styles/tokens*.css`)의 값, 주석.

## 3. 결과 가르기

위반마다 셋 중 하나로 가른다.

1. **고친다** — 대부분. 표의 「고치는 법」대로 바꾸고 다시 돌린다.
2. **승인된 예외다** — W4에서 승인된 토큰 예외(카탈로그 「승인된 예외」 장)라면, 값을 확장 토큰(`tokens-ext.css`)으로 옮기고 쓰는 줄에 `/* token-exception: <카탈로그 항목> */` 를 단다. 주석만 달고 직접 값을 그대로 두지 않는다 — 확장 토큰을 쓰면 대개 위반 자체가 사라진다.
3. **승인 안 된 예외가 필요하다** — 고치지 말고 멈춘다. W4 토큰 예외 요청으로 올린다 (무엇을 · 왜 · 가장 가까운 DS 토큰 · 안 받으면 어떻게 되는가). 승인 없이 예외 주석을 달지 않는다.

- 잘못 잡은 것(오탐)이라고 판단하면 보고서에 「오탐 — 이유」를 적는다. 판단이 애매하면 고치는 쪽을 택한다.

## 4. 통과 조건

- 위반 0건 (보고서 「결과: 위반 0건」 · 종료 코드 0).
- 토큰 원본을 찾았다 (R6 검사가 돌았다).
- 예외 주석마다 카탈로그 「승인된 예외」 항목이 있다 — 예외 주석 수와 승인 항목을 맞춰 본다.

## 지킬 것

- 검사를 통과시키려고 값을 지역 변수(`--my-gap: 12px`)에 숨기지 않는다. 스크립트는 토큰 정의 파일 밖의 사용자 정의 속성 값도 검사한다.
- 스크립트가 못 잡는 것도 있다 (JS로 계산한 스타일 · 외부 라이브러리 기본값 · 이미지 안의 색). W8 캡처를 직접 보는 일을 대신하지 않는다.
- 보고서는 `_workspace/reviews/` 에 둔다.
