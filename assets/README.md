# assets — 가공 · 생성 소스

원본(profile 12장, 기본 `assets-source/`)은 고치지 않는다. 원본을 가공하거나 새로 만든 소스는 **만든 도구별 폴더**에 둔다. 현황 · 빈칸 · 계획은 `Docs/asset-inventory.md`.

## 만드는 도구 분담

| 종류 | 도구 | 폴더 | 남길 기록 |
|---|---|---|---|
| 2D 그래픽 (도식 · 일러스트 · 다이어그램 · SVG) | Claude (SVG · 스크립트로 직접) | `assets/2d-claude/` | 만든 스크립트 · 원본 SVG |
| 3D 그래픽 · 아이콘 · 실사 같은 이미지 | GPT / Codex (이미지 생성 · 편집) | `assets/3d-image-gpt/` | `prompts.log` — 프롬프트 · 모델 · 날짜 · 원본 |
| 고품질 3D 모델링 · 3D 모션 · 인터랙션 | Blender (`blender` MCP) | `assets/3d-model-blender/` | `.blend` 원본 · 내보낸 glTF/GLB · 렌더 설정 |
| 원본 가공 (자르기 · 변환 · 압축 · 웹용 모델 · 생성 아님) | 스크립트 | `assets/processed/` | 쓴 명령 · 스크립트 |

## 규칙

- AI · 3D로 만든 이미지는 화면에서 연출 표시를 단다 (profile 12장, 기본 「연출 이미지」). 실사로 바꾸면 지운다.
- 실제 사진 · 인증 · 사람 · 장소처럼 생성하면 사실과 달라지는 것은 만들지 않는다 (`Docs/asset-inventory.md` 3장).
- 품질이 떨어지는 결과는 쓰지 않는다 (UX 가이드 B7).
- 웹에서 쓰는 3D 모델은 `assets/processed/models/` 에 압축본을 두고 구현 때 `app/public/models/` 로 복사한다 (`harness/stacks.md` 3-1).
- 구현 때 화면이 쓰는 파일은 `app/public/` (또는 프레임워크 규칙)으로 복사한다. 이 폴더가 원본이다.
