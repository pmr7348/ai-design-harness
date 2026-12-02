# 시각 명세 — schedule (빠른 일정 등록) · 2차

> W6 · `ui-detail` A 모드 · 기준 `Docs/ui-visual-guide.md` · 토큰 `app/src/styles/tokens.css` (DS none)
> 2차 (2026-11-29): ui-review 1차 반영 — 대비 값을 contrast 스크립트로 다시 잼 · 글자 4단계 · 모서리 4종 · 컨트롤 선 토큰 · 장식 색 정리 · 상태 추가

## 1. 정보 위계
1. 맨 아래 주 행동 「확인 후 일정 생성」 (P1) — 유일한 강조색 채움
2. 카드 제목 18 / 600
3. 선택된 값 (칩 채움 반전 · 켜진 토글 · 현재 탭)
※ 첫 화면에 입력 카드가 없는 것(카드 순서)은 UX 판단으로 넘김

## 2. 골격 (390)
앱 바 56 → 탭 48 → 카드 열(좌우 space-4 · 사이 space-4) → 토글 목록(좌우 space-5 — 카드 안 글자선 36에 맞춤) → 하단 고정 CTA. 마지막 내용 아래 CTA 높이 + 여백. 데스크톱: 가운데 480 열.

## 3. 색 배분
| 몫 | 면 |
|---|---|
| 60 | bg-page |
| 30 | bg-surface 카드 · 앱 바 · 탭 / bg-inset 카드 안 칸 (QR 둘레 · 파일 칩 · 타일 · 시간 칸 · 세그먼트 트랙 · 제안 칸 · 태그) |
| 10 | brand — 주 버튼 · 현재 탭 · 켜진 토글 · 보조 테두리 버튼 둘 · 제안 아이콘 · 포커스 |
| 선택 | selected-solid 칩 채움 반전 |
| 연출 | 강좌 카드 아래 brand → purple 선 한 곳 |
| 상태 | star — 즐겨찾기 켜짐 · danger — 오류 칸 |
| 중립으로 바꾼 것 | 파일 칩 · 아바타 · 타일 아이콘 · 회의내용 점 · 평생소장 태그 |

## 4. 대비 — contrast 스크립트 값 (`_workspace/reviews/contrast-schedule-20261129.md`)
| 짝 | 쓰임 | 값 |
|---|---|---|
| fg-default / surface | text | 17.44 |
| fg-muted / surface · inset · page | text | 6.29 · 5.87 · 5.72 |
| fg-inverse / brand · brand-hover | text | 5.87 · 7.28 |
| fg-inverse / selected-solid | text | 15.94 |
| brand / surface · brand-weak | text | 5.87 · 5.14 |
| danger / surface | text | 4.80 |
| stroke-control / surface · page | ui | 3.70 · 3.37 |
| focus / surface · page | ui | 5.87 · 5.33 |
| fg-subtle / surface | 안내 글자 · 비활성 전용 | 3.25 |

## 5. 글자 4단계
| 토큰 | 값 | 역할 |
|---|---|---|
| font-size-small | 13 | 라벨 · 보조 · 주석 · 태그 |
| font-size-body | 15 | 본문 · 칩 · 칸 · 버튼 · 탭 · 블록 라벨 · 정보 칸 제목 |
| font-size-title | 18 | 앱 바 · 카드 제목 · 강좌 제목 |
| font-size-display | 22 | 큰 값 (날짜) |
굵기 400 · 500 · 600. 줄 높이 본문 1.45 · 제목 1.3. 자간 −2%. tabular 숫자. keep-all · text-wrap pretty.

## 6. 간격
| 관계 | 토큰 |
|---|---|
| 화면 좌우 · 카드 사이 | space-4 |
| 카드 안 좌우 / 위아래 (모든 카드) | space-5 / space-6 |
| 제목 → 보조 | space-1 |
| 카드 안 블록 사이 | space-5 |
| 라벨 → 내용 | space-3 |
| 칩 · 타일 사이 | space-2 |

## 7. 면 · 경계 · 깊이
바탕 page → surface → inset. 테두리: 입력 칸(stroke-control) · 정보 칸 · 기간 알약(stroke-weak). 그림자: CTA(floating) · 세그먼트 손잡이 · 토글 손잡이(raised). 모서리 4종: field 12(칸 · 태그 · 파일 칩 · 타일 아이콘) · inner 16(안쪽 칸) · card 20 · pill(칩 · 버튼 · 세그먼트 · 토글 · 아바타).

## 8. 아이콘
선 아이콘 한 세트 · 선 2 · 16 / 20 / 24. 타일 아이콘도 선 24 (흰 칸 40 안). 즐겨찾기 별만 켜짐에서 채움.

## 9. 상태
| 부품 | 기본 | 호버 | 눌림 | 포커스 | 선택 · 켜짐 | 비활성 | 진행 중 · 오류 |
|---|---|---|---|---|---|---|---|
| 주 버튼 | brand | brand-hover | brand-pressed + scale-pressed | 링 2 | — | inset-pressed 바탕 · fg-subtle 글자 · 그림자 없음 | 점 3개 · 폭 유지 · 누름 막음 |
| 보조 테두리 버튼 | brand 선 · 글자 | brand-weak | brand-weak + scale | 링 | — | — | — |
| 칩 | inset · muted | inset-hover | inset-pressed | 링 | selected-solid · inverse · 600 | — | — |
| 입력 칸 | stroke-control | stroke-control-hover | — | brand 선 2 | — | — | 오류: danger 선 2 + 아래 글자 · 아이콘 |
| 타일 | inset | inset-hover | inset-pressed + scale | 링 | — | — | — |
| 세그먼트 | 트랙 inset | 글자 default | — | 링 | 손잡이 미끄러짐 (duration-base) | — | — |
| 토글 | stroke-control | — | — | 링 | brand · 손잡이 이동 | — | — |
| 즐겨찾기 | 선 별 · muted | inset-hover | — | 링 | 채운 star · default 글자 | — | — |
누름 영역 44: 칩 · 보조 버튼은 높이 44, 토글 · 추가 버튼은 투명 확장. 움직임 줄이기에서 연결(세그먼트 · 토글) · 진행 점 끔.

## 10. 끝단
칩 가로 줄 끝 잘림(360에서 33px 보임) · 강좌 제목 2줄 말줄임 · 참여자 4 + 추가.

## 11. 토큰 예외
없음.
