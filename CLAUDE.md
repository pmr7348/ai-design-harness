# 화면 작업 하네스 (기본 틀)

어떤 프로젝트든 **PRD 하나로 시작해 화면을 설계 · 구현 · 검수까지** 끌고 가는 작업 틀이다. 하네스(워크플로우 · 가이드 · 에이전트 · 스킬)는 프로젝트마다 같고, 프로젝트마다 다른 값은 **`Docs/project-profile.md` 한 곳**에만 둔다.

```
PRD를 Docs/prd/ 에 넣는다
   → W0 「PRD 반영」: PRD를 읽어 project-profile.md · 기술 스택 · 화면 목록을 채운다 → 승인권자 승인
   → R1 ~ R3 레퍼런스 (프로젝트에 한 번)
   → 화면마다 W1 ~ W10 (common 먼저)
```

**지금 상태는 `Docs/project-profile.md` 맨 위 「상태」를 본다.** 「빈 틀」이면 어떤 화면 작업도 시작하지 않고, PRD를 받아 W0부터 한다. 승인권자 · 서비스 이름 · 화면 목록 · 금지 · 말 규칙은 전부 profile에서 읽는다 — 이 문서나 하네스 문서에 프로젝트 값을 적지 않는다.

## 폴더

```
./
├─ CLAUDE.md                    이 문서 — 하네스 규칙 요약
├─ .claude/
│  ├─ agents/                   ux-designer · ui-reviewer · ux-writer
│  └─ skills/                   ux · ui-detail · ux-writing (에이전트용) · prd-intake · reference · token-check · visual-qa (메인용, 스크립트 포함)
├─ harness/
│  ├─ workflow.md               화면 작업 순서 정본 (W0 · R1 ~ R3 · W1 ~ W10)
│  ├─ orchestrator.md           단계별 담당 · 주고받는 것 · 멈춤/되돌림
│  └─ stacks.md                 기술 스택 선택지와 켜지는 규칙 (Vite · Next.js · SEED · 다른 DS · three.js · R3F)
├─ Docs/
│  ├─ prd/                      기획 정본 — PRD.md 는 틀. 프로젝트 PRD를 여기에 둔다
│  ├─ project-profile.md        프로젝트 값의 단일 원본 (W0이 채움)
│  ├─ tentative-data.md         가 값 목록
│  ├─ asset-inventory.md        소스 현황 · 빈칸
│  ├─ ux-guide.md               UX 판단 기준 (어느 프로젝트나)
│  ├─ ux-writing-guide.md       문구 규칙 (어느 프로젝트나)
│  ├─ ui-visual-guide.md        UI 시각 디테일 기준 — 색 · 글자 · 간격 · 격자 · 면 · 부품 · 상태 (어느 프로젝트나)
│  ├─ design-system/            <ds>-catalog.md · custom-registry.md
│  ├─ visual-spec/              화면별 시각 명세 (W6)
│  └─ reference/                레퍼런스 (R1 ~ R3) — plan.md · index.md · 기능별 폴더
├─ _workspace/
│  ├─ drafts/                   초안 (UX 설계 점검 · 문구)
│  ├─ reviews/                  검수 결과
│  ├─ outputs/                  확정본 · 캡처 (확정본은 승인 뒤에만)
│  └─ status.md                 진행판
├─ examples/                    실제 검증 테스트 예시 (quick-schedule) — 하네스 규칙의 근거 · 참고용
├─ assets/                      가공 · 생성 소스 — 만든 도구별 폴더 (assets/README.md)
├─ assets-source/               원본 소스 — 있으면 고치지 않는다 (위치는 profile 12장)
└─ app/                         구현 (W7에서 만든다 · 스택은 profile 10장)
```

새 파일은 이 구조에 맞춰 둔다. 다른 곳에 두어야 하면 먼저 묻는다.

## 무엇이 정본인가

내용이 부딪히면 위에 있는 것을 따르고, 아래 문서를 고친다.

1. `Docs/prd/` — 프로젝트 PRD (여러 파일이면 profile 2장의 순위)
2. `Docs/project-profile.md` — PRD에서 옮긴 프로젝트 값
3. `harness/workflow.md` → `harness/orchestrator.md` → `harness/stacks.md` — 작업 방법
4. `Docs/ux-guide.md` · `Docs/ux-writing-guide.md` — 판단 · 문구 기준

**(가)** 는 확인 전 임시 값이다. 가 값으로 멈추지 않고 진행하고, 답이 오면 고친다 (`Docs/tentative-data.md`). PRD에 없어 기본값으로 채운 것은 **가정**으로 표시하고 profile 13장에 남긴다.

## 화면 작업은 워크플로우대로

화면을 만들거나 고칠 때는 `harness/workflow.md` 의 단계를 따른다. 요약:

| 단계 | 하는 일 | 담당 |
|---|---|---|
| **W0** | **PRD 반영 → profile · 기술 스택 · 화면 목록 채움 → 승인 대기** (프로젝트에 한 번, PRD가 바뀌면 바뀐 곳만) | 메인 (`prd-intake`) → 승인권자 |
| **R1** | **레퍼런스 수집 계획 → 승인 대기** (프로젝트에 한 번) | 메인 (`reference`) → 승인권자 |
| R2 | 레퍼런스 수집 — 유아이볼 MCP · **기능별 폴더** `Docs/reference/<NN-기능>/` | 메인 (`reference`) |
| R3 | 레퍼런스 분석 — 패턴 번호 `ref:` | `ux-designer` |
| W1 | PRD 정독 | 메인 |
| W2 | UX 설계 점검 | `ux-designer` |
| W3 ~ W3.7 | DS 매칭 · 「없다」 반박 · 파일/인라인 판정 | 메인 |
| **W4** | **컴포넌트 제안 → 승인 대기** | 메인 → 승인권자 |
| W5 | 문구 초안 | `ux-writer` |
| W6 | 시각 명세 — 색 배분 · 대비 · 격자 · 간격 표까지 토큰으로 (`Docs/ui-visual-guide.md`) | 메인 (`ui-detail`) |
| W7 | 구현 (`harness/stacks.md`) · 끝에 토큰 검사 위반 0건 | 메인 (`token-check`) |
| W8 | 자가 시각검수 — 캡처 스크립트로 폭 · 상태 · 움직임 · 3D를 찍고, 캡처를 직접 본다 (폭은 profile 9장, 기본 360 · 390 · 1440) | 메인 (`visual-qa`) |
| W9 | 리뷰어 3종 **동시에** — 심각 0건까지 | `ux-designer` · `ui-reviewer` · `ux-writer` |
| W10 | Custom 등록 | 메인 |

화면 순서는 profile 6-2 (`common` 공통 부품이 먼저).

### PRD를 받으면 (W0)

1. PRD를 `Docs/prd/` 에 둔다 (틀: `Docs/prd/PRD.md`).
2. **서비스 이름 · 한 줄 정의 · 범위(화면 목록)** 가 없으면 먼저 묻는다 — 이 셋은 가정으로 채우지 않는다.
3. `Docs/project-profile.md` 를 칸마다 채우고 출처(PRD 장 · 가정)를 단다. 기술 스택은 PRD에 있으면 그대로, 없으면 기본값 `vite-react` · `seed` · 3D `none`. 3D 장면이 범위에 있으면 `r3f` / `three`.
4. 가 값 · 진행판을 시작하고, 가정 로그 전부를 승인 요청 본문에 실어 멈춘다.

### 초안 품질 기준 (모든 단계 · 에이전트 · 스킬에 적용)

1. **초안부터 완성 수준.** UX 기능 · UX 흐름 · UI 시각 디테일을 첫 결과물(설계 점검 · 문구 · 시각 명세 · 첫 구현)에서 채운다. 「일단 올리고 검수에서 다듬는다」를 하지 않는다. 기준: `Docs/ux-guide.md` 4-2 (D1 ~ D10).
2. **상호작용 · 움직임은 적재적소에.** 반응 · 연결 · 안내 · 연출 중 일을 하는 자리에만 넣고, 필요한 자리에는 빠뜨리지 않는다. 기준: `Docs/ux-guide.md` 7-1 (M1 ~ M4 · 상호작용 상태 표).

둘 다 DS 토큰 안에서 한다 (시간 · 곡선도 DS duration · easing). profile 5장의 금지는 그대로다. 미달은 W9에서 「보통」 — 다음 회차로 미루지 않는다.

## 디자인 시스템 — DS 먼저, Custom은 증명한 뒤에

- 기본 DS는 **당근 SEED**(`@seed-design/react` · `@seed-design/css`, Figma는 `seed-figma` MCP). 프로젝트가 다른 DS를 고르거나 DS 없이 가면 `harness/stacks.md` 2장대로 카탈로그 · 토큰을 먼저 만든다.
- 기획 의도에 맞는 DS 컴포넌트가 없을 때만 Custom을 만든다. **「없다」는 설치본 DS 코드를 열어 확인한 뒤에 적는다** (W3.5).
- Custom과 인라인 스타일의 값은 **전부 DS 토큰**이다. `#hex` · 토큰에 없는 px · 직접 적은 글꼴 값 금지. 예외는 W4에서 승인받은 것만, 확장 토큰(`app/src/styles/tokens-ext.css`)으로 정의하고 코드에 `/* token-exception: … */`.
- Custom 코드는 `app/src/components/custom/<Name>/` 에, 등록은 `Docs/design-system/custom-registry.md` 에 **덧붙이기만** 한다. 3D 장면은 항상 Custom이다.
- 공통 데이터(profile 7-2)는 `app/src/data/` 한 곳에서 정의한다.

## 기술 스택

profile 10장에서 고르고, 켜지는 규칙은 `harness/stacks.md`:

| 축 | 선택지 | 기본값 |
|---|---|---|
| 프레임워크 | `vite-react` · `nextjs` (App Router) | `vite-react` |
| DS | `seed` · `<다른 DS>` · `none` | `seed` |
| 3D | `none` · `three` · `r3f` (React Three Fiber) | `none` |

## 어느 프로젝트나 지킬 것

- 한 화면에 **색 채운 버튼은 하나**. 공통 영역 버튼은 테두리 계열 (UX 가이드 B1).
- 같은 역할은 같은 부품 (B2) · 보던 값은 다음 화면에 따라온다 (B4).
- **확인된 것만 보여 준다.** 확인 안 된 수치 · 기간 · 일정 · 파트너 수를 화면에 쓰지 않는다.
- 다크 패턴 금지 (UX 가이드 5-7).
- 품질이 떨어지는 소스는 쓰지 않는다. AI · 3D 이미지에는 연출 표시 (profile 12장).
- 참고 서비스는 분위기 · 형식만 참고하고 베끼지 않는다.
- 이 프로젝트만의 규칙 · 금지 · 쓰지 않는 말은 **profile 4 · 5 · 8장**이 정한다.

## 소스 만들기 — 도구 분담

새 소스가 필요하면 종류별로 정해진 도구로 만들고 그 폴더에 둔다. 자세한 것은 `assets/README.md`.

| 종류 | 도구 | 폴더 |
|---|---|---|
| 2D 그래픽 | Claude | `assets/2d-claude/` |
| 3D 그래픽 · 아이콘 · 실사 이미지 | GPT / Codex | `assets/3d-image-gpt/` |
| 고품질 3D 모델링 · 3D 모션 · 인터랙션 | Blender | `assets/3d-model-blender/` |
| 원본 가공 (자르기 · 변환 · 압축, 생성 아님) | 스크립트 | `assets/processed/` |

## 일하는 방식

- 결과물은 `_workspace/drafts/` → `_workspace/reviews/` → (승인 뒤) `_workspace/outputs/` 순으로 옮긴다.
- 에이전트 결과는 **파일이 이번 실행에 실제로 생겼는지** 확인한 뒤에 믿는다.
- 에이전트가 「가이드 수정 필요」를 보고하면: 이 프로젝트에만 해당하면 **profile**, 어느 프로젝트에나 해당하면 **가이드**를 고친다 (승인 뒤).
- 가이드 · 워크플로우 · profile을 고치면 그 문서 끝의 **개정 이력**에 한 줄을 더한다.
- 설치된 `my-design-harness` 플러그인은 이 하네스에서 쓰지 않는다.
- 승인권자께 드리는 보고는 `harness/orchestrator.md` 8장 형식으로 짧게.
