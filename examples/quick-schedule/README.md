# 검증 테스트 — 빠른 일정 등록

UI 시각 디테일 기준(`Docs/ui-visual-guide.md`) · `ui-detail` 스킬 · `ui-reviewer` 에이전트가 화면 퀄리티를 실제로 올리는지 확인한 테스트예요. 실제 프로젝트가 아니에요.

## 무엇을 했나

1. Figma 예시를 참고해 모바일 「빠른 일정 등록」 화면 하나를 하네스 순서대로 만들었어요 (W6 시각 명세 → W7 구현 → 토큰 검사 → W8 캡처).
2. 1차 구현에 **결함 4개를 몰래 숨겼어요** — 리뷰어에게는 알려 주지 않았어요 (`_sealed/planted-defects.md`).
3. `ui-reviewer` 로 3번 검수하고, 매번 지적을 고치고, 검수에서 드러난 하네스의 빈틈도 고쳤어요.

## 결과

| 회차 | 심각 | 보통 | 가벼움 |
|---|---|---|---|
| 1차 | 0 | 21 | 4 |
| 2차 | 0 | 4 | 5 |
| 3차 | 0 | 1 | 5 |

- 숨긴 결함 4개 → 1차에서 **4개 모두 발견**
- 자동 검사(토큰 검사)는 숨긴 결함을 하나도 못 잡았어요 — 토큰은 지키되 체계를 어긴 결함이라 눈(리뷰어)이 필요했어요
- 3차 뒤 남은 보통 1건(눌림 상태 누락)도 고쳤어요 (마지막 수정은 리뷰어 4차 검수 없이 자동 검사로만 확인)

## 파일

| 위치 | 내용 |
|---|---|
| `app/index.html` | 최종(3차) 구현 — 브라우저로 열기. `?state=loading` · `disabled` · `error` 로 상태 화면 |
| `app/src/styles/tokens.css` | 토큰 (디자인 시스템 없이 `none` 방식) |
| `Docs/project-profile.md` | 테스트용 프로젝트 정보 |
| `Docs/visual-spec/schedule.md` | W6 시각 명세 (2차) |
| `_workspace/reviews/ui-review-*.md` | 리뷰어 1 · 2 · 3차 검수 결과 |
| `_workspace/reviews/token-check-*` · `contrast-*` | 자동 검사 결과 |
| `_workspace/outputs/schedule*/` | 회차별 캡처 · 촬영 기록 · W8 자가 판정 |
| `_sealed/planted-defects.md` | 숨긴 결함 목록 |

1차 구현 코드는 2 · 3차로 고치면서 덮어써져 남아 있지 않아요. 1차 모습은 `_workspace/outputs/schedule/` 캡처로 볼 수 있어요.
