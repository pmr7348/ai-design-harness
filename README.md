# AI 디자인 하네스

**PRD 한 장을 넣으면, AI가 정해진 순서와 기준으로 화면을 설계 · 구현 · 검수하는 작업 틀**이에요.
[Claude Code](https://claude.com/claude-code)에서 이 폴더를 열면 워크플로우 · 가이드 · 에이전트 · 스킬이 함께 동작해요.

> 테스트 공유용이에요. 써 보시고 막히는 곳 · 이상한 결과 · 좋았던 점을 알려 주세요.

## 왜 만들었나

AI에게 「화면 만들어 줘」라고만 하면 기획 의도와 다르고, 화면마다 버튼이 다르고, 호버 · 오류 · 대비 같은 디테일이 빠져요. **기준이 없어서**예요.
이 하네스는 기준(UX · UI 시각 · 문구 가이드)과 순서(W0 ~ W10), 사람의 승인 지점(4곳), 3중 검수(리뷰어 3명 + 자동 검사)를 정해 둬요.

## 흐름

```
PRD를 Docs/prd/ 에 넣는다
 → W0  PRD 반영      프로젝트 정보 · 화면 목록 · 기술 스택을 채움 → 승인
 → R1~R3 레퍼런스    비슷한 앱 화면을 모아 패턴으로 → 승인
 → 화면마다 W1 ~ W10
     W2 UX 설계 → W3~W4 컴포넌트 (승인) → W5 문구 → W6 시각 명세
     → W7 구현 (토큰 검사 0건) → W8 캡처로 직접 검수 → W9 리뷰어 3명 동시 검수 (심각 0건까지) → W10 등록
```

## 시작하기

1. 이 저장소를 받아 Claude Code로 폴더를 열어요.
2. 만들 서비스의 PRD를 `Docs/prd/` 에 넣어요. 틀은 [`Docs/prd/PRD.md`](Docs/prd/PRD.md) — 최소한 **서비스 이름 · 한 줄 정의 · 만들 화면 목록**은 있어야 해요.
3. Claude에게 「**W0 진행해줘**」라고 말해요. PRD를 읽어 [`Docs/project-profile.md`](Docs/project-profile.md)를 채우고, 비어 있는 칸은 「가정」으로 표시해 승인을 요청해요.
4. 승인하면 레퍼런스 → 화면 작업이 순서대로 진행돼요. 멈춰서 물어보는 곳은 4곳(W0 · R1 · W4 · 완료 확인)뿐이에요.

## 기술 스택 (프로젝트마다 고름)

| 축 | 고를 수 있는 것 | 기본값 |
|---|---|---|
| 프레임워크 | Vite + React · Next.js | Vite + React |
| 디자인 시스템 | 당근 SEED · 다른 디자인 시스템 · 없음(토큰 파일) | SEED |
| 3D | 없음 · three.js · React Three Fiber | 없음 |

자세한 규칙은 [`harness/stacks.md`](harness/stacks.md).

## 폴더

| 위치 | 내용 |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | 하네스 규칙 요약 — Claude가 매번 읽어요 |
| [`harness/`](harness/) | `workflow.md` 순서 정본 · `orchestrator.md` 누가 무엇을 · `stacks.md` 기술 스택 |
| [`Docs/project-profile.md`](Docs/project-profile.md) | 프로젝트마다 다른 값의 단일 원본 (W0이 채움 · 지금은 빈 틀) |
| [`Docs/ux-guide.md`](Docs/ux-guide.md) | UX 판단 기준 — 피라미드 · 사용성 20 · 게슈탈트 · Laws of UX · 상호작용 · 움직임 |
| [`Docs/ui-visual-guide.md`](Docs/ui-visual-guide.md) | UI 시각 디테일 기준 — 색 · 글자 · 간격 · 격자 · 면 · 부품 · 상태 · 흔한 실수 |
| [`Docs/ux-writing-guide.md`](Docs/ux-writing-guide.md) | 문구 규칙 |
| [`.claude/agents/`](.claude/agents/) | 리뷰어 3명 — `ux-designer` · `ui-reviewer` · `ux-writer` |
| [`.claude/skills/`](.claude/skills/) | `prd-intake` · `reference` · `ux` · `ui-detail` · `ux-writing` · `token-check` · `visual-qa` |
| [`examples/quick-schedule/`](examples/quick-schedule/) | **실제 검증 테스트** — 아래 참고 |

## 실제 테스트 예시 — `examples/quick-schedule/`

모바일 「빠른 일정 등록」 화면 하나로 UI 시각 기준과 리뷰어가 실제로 일하는지 확인했어요.

- 1차 구현에 **결함 4개를 몰래 숨기고** 리뷰어에게 알려 주지 않았어요 → **4개 모두 찾아냄** (`_sealed/planted-defects.md`)
- 3번 검수하는 동안 고칠 것(보통) **21 → 4 → 1**
- 검수하면서 하네스에도 규칙 9개 · 자동 검사 4개가 늘었어요
- 구현은 `app/index.html` — 브라우저로 바로 열려요 (글꼴은 인터넷에서 불러옴)
- 회차별 검수 결과 `_workspace/reviews/` · 캡처 `_workspace/outputs/schedule*` · 시각 명세 `Docs/visual-spec/schedule.md`

## 필요한 것

- Claude Code
- Node.js (자동 검사 스크립트용)
- Playwright (W8 캡처용 — 앱 폴더에서 `npm i -D playwright && npx playwright install chromium`)
- 레퍼런스 수집은 유아이볼 MCP, Figma 읽기는 Figma MCP를 쓰면 좋아요 (없어도 진행은 돼요)

## 알아 두면 좋은 것

- 결과물은 `_workspace/drafts/` → `reviews/` → (승인 뒤) `outputs/` 로 쌓여요.
- 값은 언제나 디자인 시스템 토큰이에요. `#hex` · 토큰 밖 px는 자동 검사가 막아요.
- 가이드 · 워크플로우를 고치면 문서 끝 「개정 이력」에 한 줄을 남겨요.

## 라이선스

[MIT](LICENSE) — 자유롭게 쓰고, 고치고, 나눠도 돼요. 저작권 표시만 남겨 주세요.
