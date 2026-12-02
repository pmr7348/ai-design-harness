# SEED 카탈로그 (설치본 기준)

> 생성: 2026-10-29 · 출처: `app/node_modules/@seed-design/react` · `@seed-design/css` **3.1.0**
> 쓰는 곳: `harness/workflow.md` W3 · W3.5 (DS가 `seed` 일 때 · `harness/stacks.md` 2-1). SEED 버전을 올리면 다시 만든다. **새 프로젝트는 첫 구현 회차에 설치본으로 다시 확인한다** — 아래 1 · 2장은 3.1.0 기준 참고본이다.
> 이 문서의 이름 · 값은 설치본에서 읽은 것이다. 「없다」고 적기 전에 이 표 → 설치본 recipe(`css/recipes/*.css`) 순으로 확인한다.

---

## 1. 컴포넌트 (`@seed-design/react` export)

| 묶음 | 컴포넌트 |
|---|---|
| 레이아웃 · 기본 | `Box` · `Flex` · `Stack` · `Grid` · `GridItem` · `Float` · `Layout` · `AspectRatio` · `Divider` · `Text` · `Icon` · `VisuallyHidden` · `Portal` · `ConsistentWidth` · `ResponsivePair` |
| 행동 | `ActionButton` · `ToggleButton` · `FloatingActionButton` · `ContextualFloatingButton` · `ReactionButton` · `FieldButton` |
| 입력 | `TextField` · `Field` · `Fieldset` · `Checkbox` · `RadioGroup` · `RadioGroupField` · `Switch` · `Select` · `SelectBox` · `SegmentedControl` · `Slider` · `QuantityPicker` · `DatePicker` · `WheelPicker` · `SearchInput` · `AttachmentInput` · `AttachmentDisplay` |
| 선택 · 태그 | `Chip` · `ChipTabs` · `Tabs` · `TagGroup` · `Badge` · `NotificationBadge` · `Count` |
| 덮개 | `Dialog` · `AlertDialog` · `ResponsiveDialog` · `BottomSheet` · `BottomSheetHandle` · `MenuSheet` · `SwipeableMenuSheet` · `Menu` · `Popover` · `HelpBubble` · `HelpBubbleTooltip` · `SidePanel` · `ResponsiveSidePanel` |
| 탐색 | `NavigationMenu` · `SideNavigation` · `Accordion` · `List` · `Footer` |
| 상태 · 피드백 | `Snackbar` · `Callout` · `PageBanner` · `Skeleton` · `LoadingIndicator` · `ProgressCircle` · `ContentPlaceholder`(※ 이미지 자리 회색 박스 — 빈 상태용 아님) · `IdentityPlaceholder` · `PullToRefresh` · `ScrollFog` |
| 이미지 | `ImageFrame` · `Avatar` |
| 당근 전용 (웹사이트에서는 보통 쓰지 않음) | `MannerTemp` · `MannerTempBadge` · `Celsius` |
| 기타 | `Article` |

recipe(스타일) 목록: `css/recipes/` — accordion · action-button · app-bar · badge · bottom-sheet · callout · checkbox · chip · chip-tabs · dialog · field · floating-action-button · footer · image-frame · list-item · menu · page-banner · popover · progress-circle · radio · segmented-control · select · side-navigation · skeleton · snackbar · switch · tabs · tag-group · text · text-input · toggle-button 등.

## 2. 토큰

### 2-1. 색 (semantic 우선)

| 묶음 | 토큰 (예) | 기본값 |
|---|---|---|
| 바탕 | `--seed-color-bg-layer-default` · `-layer-basement` · `-neutral-muted` · `-neutral-weak` · `-neutral-inverted` · `-overlay` | gray-00 · gray-200 · gray-100 · gray-200 · gray-900 · black-alpha-700 |
| 브랜드 바탕 | `--seed-color-bg-brand-solid` · `-brand-weak` | **carrot(당근 주황)** 600 · 100 |
| 긍정(그린) | `--seed-color-bg-positive-solid` · `-positive-weak` | green-700 · green-100 |
| 글자 | `--seed-color-fg-neutral` · `-neutral-muted` · `-neutral-subtle` · `-neutral-inverted` · `-placeholder` · `-brand` · `-positive` | gray-1000 · gray-800 · gray-700 · gray-00 · gray-600 · carrot-600 · green-700 |
| 선 | `--seed-color-stroke-neutral-weak` · `-neutral-subtle` · `-neutral-muted` · `-neutral-solid` · `-focus-ring` | gray-400 · black-α200 · black-α300 · gray-800 · blue-600 |
| 팔레트 | `--seed-color-palette-{gray,green,blue,red,yellow,purple,carrot}-{100…1000}` · `static-white(-alpha-*)` · `static-black(-alpha-*)` | gray는 **차가운 회색** (`#f7f8f9` … `#1a1c20`) |

- 그린 팔레트: 100 `#edfaf6` · 300 `#b9e9d2` · 500 `#42c593` · 700 `#079171` · 800 `#00745f` · 900 `#075445` · 1000 `#0a2b24`.

### 2-2. 크기 · 간격 · 모양 · 움직임

| 토큰 | 범위 | 웹사이트에서의 한계 |
|---|---|---|
| `--seed-dimension-x1` … `x16` | 4 · 8 · 12 · 16 · 20 · 24 · 28 · 32 · 36 · 40 · 48 · 52 · 56 · 64px | 섹션 사이 여백(120~200px)이 없다 |
| `--seed-font-size-t1` … `t14` | 11 · 12 · 13 · 14 · 16 · 18 · 20 · 22 · 24 · 26 · 28 · 32 · 40 · 48px (+ `-static`) | 디스플레이 제목(64~160px)이 없다 |
| `--seed-line-height-t1` … `t14` | 15 … 60px | 디스플레이 행간 없음 |
| `--seed-font-weight-{regular,medium,bold}` | 400 · 500 · 700 | 세리프 디스플레이 굵기는 별도 |
| `--seed-radius-r1` … `r6` | 4 · 8 · 12 · 16 · 20 · 24px | 충분 |
| `--seed-shadow-s1` … `s3` | 1 · 2 · 4px 그림자 | 충분 |
| `--seed-duration-d1` … `d6` | 50ms … 300ms | 등장 연출(600ms~1.2s)이 없다 |
| `--seed-timing-function-{linear,easing,enter,exit,enter-expressive,exit-expressive}` | — | 충분 (`enter-expressive` 활용) |
| 글꼴 | SEED는 시스템 고딕 계열 | 영문 세리프 디스플레이가 없다 |

### 2-3. SEED의 웹 층 (2026-10-29 확인)

SEED는 앱 전용이 아니다. 설치본과 토큰 원본(`@seed-design/rootage-artifacts` 3.1.0)에서 확인한 웹용 장치:

| 장치 | 내용 |
|---|---|
| 브레이크포인트 | `@seed-design/css/breakpoints` — base 0 · **sm 480 · md 768 · lg 1280 · xl 1440** (`mediaQueries` 제공) |
| 반응형 속성 | `Box` 계열 `--seed-box-*-{sm,md,lg,xl}` (padding · margin · gap · display · width · flex-direction …) · `useBreakpoint` · `useBreakpointValue` · `BreakpointProvider` |
| 반응형 컴포넌트 | `ResponsiveDialog` · `ResponsiveSidePanel` · `ResponsivePair` · `SideNavigation` · `Grid` |
| 웹 타이포 | 토큰 원본 설명: **t11 ~ t14(28 · 32 · 40 · 48px)는 「sm 이상에서만 쓰기를 권장」** — 이것이 SEED의 웹 큰 글자 층이다. 그 위(디스플레이)는 없다 |
| 간격 | 최대 x16 = 64px. 웹 전용 큰 간격은 없다 |

→ **결론:** 브레이크포인트 · 반응형 속성은 SEED 것을 그대로 쓴다. 웹 큰 글자는 t11~t14까지 SEED, 그 위의 디스플레이 · 섹션 여백 · 연출 시간만 W4 승인을 받아 확장 토큰으로 더한다 (아래 3장). 미디어 쿼리 값은 SEED 브레이크포인트를 따른다 — 따로 정하지 않는다.

## 3. 웹사이트에서 흔한 빈자리 (W4 토큰 예외 후보)

SEED는 모바일 앱 UI 시스템이다. 브랜드 웹사이트의 큰 타이포 · 넓은 여백 · 긴 연출에는 스케일이 모자랄 수 있다. 아래는 **SEED 스케일을 늘리는 방향의 예외 후보**다. 프로젝트에서 필요하면 W4에서 요청하고, 승인되면 `app/src/styles/tokens-ext.css` 한 곳에 확장 토큰(접두어 profile 10장, 기본 `--ext-`)으로 정의한다 (값의 근거와 SEED 기준값을 함께 적는다). **후보일 뿐 승인된 값이 아니다.**

| # | 빈자리 | 후보 (예) | 근거 |
|---|---|---|---|
| E1 | 디스플레이 글자 크기 | `--ext-font-size-d1…d4` = 64 · 88 · 120 · 160px (모바일은 `clamp`) | SEED 최대 48px(t14)의 연장 |
| E2 | 섹션 여백 | `--ext-space-s1…s4` = 96 · 128 · 160 · 200px | SEED 최대 64px(x16)의 연장 |
| E3 | 연출 시간 | `--ext-duration-m1…m3` = 600 · 900 · 1200ms | SEED 최대 300ms(d6)의 연장. 곡선은 SEED `enter-expressive` 그대로 |
| E4 | 디스플레이 글꼴 | 라이선스가 맞는 글꼴 1종 (자체 호스팅) | SEED는 시스템 고딕 계열뿐 |
| E5 | 브랜드 색 | `--seed-color-bg-brand-*` · `--seed-color-fg-brand*` 를 SEED 팔레트의 다른 단계로 다시 연결 | 새 색을 만들지 않고 SEED 팔레트 안에서 brand 별칭만 바꾼다 (기본 brand는 당근 주황) |
| E6 | 쌓임 층 | `--ext-z-chrome` · `--ext-z-header` · `--ext-z-overlay` | SEED 대화창 · 시트 기본 층이 고정 헤더 아래로 깔릴 수 있다 |
| E7 | 제목 자간 | `--ext-letter-spacing-title` | SEED 제목(t10 ~ t14)에 자간 토큰이 없다 |
| E8 | 콘텐츠 최대 폭 · 바깥 여백 | `--ext-content-max` · `--ext-gutter` | 데스크톱 콘텐츠 폭 (profile 9장) |

## 4. 이 프로젝트에서 승인된 예외

W4에서 승인된 항목만 덧붙인다 (날짜 · 화면 회차 · 값 · 사유).

| # | 무엇 | 값 | 승인 (날짜 · 회차) |
|---|---|---|---|
| — | (아직 없음) | | |
