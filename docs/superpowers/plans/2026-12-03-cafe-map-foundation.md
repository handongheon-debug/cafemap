# 나만의카페지도 기반 구축 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Next.js + TypeScript 프로젝트를 세우고, `data/cafes.json`의 카페 9곳을 카카오맵 위 마커로 보여준다.

**Architecture:** 서버 컴포넌트 `app/page.tsx`가 `getPlaces()`로 JSON을 읽어 클라이언트 컴포넌트 `KakaoMap`에 props로 넘긴다. 카카오 SDK는 `next/script`로 직접 로드한다. 환경변수는 `lib/env.ts` 한 곳에서만 읽는다.

**Tech Stack:** Next.js(최신 안정, App Router), React, TypeScript, CSS Modules, Vitest, 카카오맵 JavaScript SDK. Node v26.13.0 / npm 11.20.0 확인됨.

**Spec:** `docs/superpowers/specs/2026-12-03-project-structure-design.md` (상위: `docs/scope.md`)

## Global Constraints

- 프로젝트 루트 = `C:\Users\00\OneDrive\바탕 화면\template\template` (기존 `data/`, `docs/`, `images/`, `.env.local` 유지, 덮어쓰지 말 것)
- 개발 서버: `next dev -p 5500` → `http://localhost:5500`
- 모든 키는 `.env.local`에서만. 코드·Git에 키 값 금지. `.env.example`에는 키 이름만
- 키 이름은 기존 `.env.local` 그대로: `NEXT_PUBLIC_KAKAO_MAP_JS_KEY`, `KAKAO_REST_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`
- `src/` 없음, Tailwind 없음(CSS Modules), ESLint 포함, import alias `@/*`
- 데이터 접근은 `lib/places.ts`의 `getPlaces()` 하나로만
- 마커: 카카오 기본 마커, `title` = 카페 이름. 초기 화면은 전체 마커가 보이도록 `LatLngBounds`
- 레이아웃: 데스크톱 = 좌측 패널(서비스 이름 "나만의카페지도" + "카페 N곳") + 지도 / 폭 768px 미만 = 상단 얇은 바 + 지도
- 사용자에게 보이는 문구는 한국어

## Review Focus

1. **JS 키가 비어 있음** → 빈 화면 대신 지도 자리에 "카카오맵 키가 설정되지 않았습니다 (.env.local의 NEXT_PUBLIC_KAKAO_MAP_JS_KEY)" 표시 — Task 3 테스트 + Task 4 확인
2. **SDK 로드 실패(도메인 미등록·네트워크)** → "카카오맵을 불러오지 못했습니다. 카카오 디벨로퍼스에 http://localhost:5500 도메인이 등록됐는지 확인하세요" 표시 — Task 4 확인
3. **좌표가 숫자가 아니거나 범위 밖인 항목** → 그 항목만 건너뛰고 나머지는 표시 — Task 2 테스트
4. **React Strict Mode 이중 마운트** → 지도·마커가 두 번 생기지 않음(마커 9개) — Task 4 확인
5. **모바일 폭(375px)** → 지도가 화면을 채우고 가로 스크롤 없음 — Task 4 확인

---

### Task 1: 프로젝트 생성, Git, 환경변수 견본

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `app/layout.tsx`, `app/page.tsx`(임시), `app/globals.css`, `.gitignore`, `.env.example`, `vitest.config.ts`
- 기존 파일 변경 없음

**Interfaces:**
- Produces: `npm run dev`(포트 5500), `npm run build`, `npm run lint`, `npm test`(= `vitest run`), alias `@/*` → 루트

- [ ] **Step 1:** `git init -b main` (루트에서)
- [ ] **Step 2:** 스크래치 폴더에서 `npx create-next-app@latest cafe-map --ts --eslint --app --no-src-dir --no-tailwind --import-alias "@/*" --use-npm` 실행 후, 생성된 파일을 루트로 복사(`node_modules` 제외, 기존 파일 덮어쓰지 않기). `public/`의 기본 SVG와 `app/page.module.css` 기본 내용은 삭제
- [ ] **Step 3:** `package.json` scripts: `"dev": "next dev -p 5500"`, `"start": "next start -p 5500"`, `"test": "vitest run"`. `npm install`, `npm install -D vitest`
- [ ] **Step 4:** `vitest.config.ts` — environment `node`, alias `@` → 루트
- [ ] **Step 5:** `.gitignore`에 `.env*.local`, `node_modules`, `.next` 포함 확인. `.env.example` = 기존 `.env.local`의 주석·키 이름을 그대로, 값은 모두 비움
- [ ] **Step 6:** `app/layout.tsx` — `lang="ko"`, metadata title "나만의카페지도". 임시 `app/page.tsx`는 "나만의카페지도" 텍스트만
- [ ] **Step 7:** 확인
  - `npm run lint` → 오류 없음
  - `npm run dev` 후 `http://localhost:5500` → "나만의카페지도" 보임
  - `git status --ignored`에 `.env.local`이 ignored로 표시, untracked 목록에 없음
- [ ] **Step 8:** 커밋 `chore: scaffold Next.js app on port 5500`

### Task 2: Place 타입과 getPlaces()

**Files:**
- Create: `types/place.ts`, `lib/places.ts`
- Test: `lib/places.test.ts`

**Interfaces:**
- Produces:
  - `types/place.ts`: `type Outlet = 'many' | 'some' | 'none'`, `type Noise = 'quiet' | 'normal' | 'loud'`, `type WorkFit = 'good' | 'ok' | 'bad'`, `interface Place { id: string; name: string; address: string; lat: number; lng: number; naver_place_url: string; open_time: string; close_time: string; is_24h: boolean; iced_americano_price: number; outlet: Outlet; wifi: boolean; noise: Noise; work_fit: WorkFit; tags: string[]; photos?: string[] }`
  - `lib/places.ts`: `export function parsePlaces(raw: unknown): Place[]`, `export async function getPlaces(): Promise<Place[]>` (서버 전용, `import 'server-only'` 없이 — 테스트에서 import해야 하므로)

- [ ] **Step 1: 실패하는 테스트 작성** (`lib/places.test.ts`)
  - `getPlaces() returns 9 cafes from data/cafes.json` → length 9, `[0].id === 'cafe-001'`, `[0].name === '나루터'`, `[0].lat === 37.5077632`
  - `parsePlaces skips items with invalid coordinates` → `[{...valid}, {...valid, id:'x', lat:'abc'}, {...valid, id:'y', lng: 500}]` 입력 시 결과 id 목록 `['cafe-001']`
  - `parsePlaces returns [] for non-array input` → `parsePlaces({})` 가 `[]`
- [ ] **Step 2:** `npm test` → FAIL (모듈 없음)
- [ ] **Step 3:** 구현. `getPlaces`는 `data/cafes.json`을 정적 import해 `parsePlaces`에 통과. 유효성: `lat`∈[-90,90], `lng`∈[-180,180] 숫자, `id`/`name` 문자열. 건너뛴 항목은 `console.warn`으로 id 출력
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** 커밋 `feat: add Place type and getPlaces from cafes.json`

### Task 3: 환경변수 모듈

**Files:**
- Create: `lib/env.ts`
- Test: `lib/env.test.ts`

**Interfaces:**
- Produces: `export function getKakaoJsKey(): string | null` — 공백 제거 후 빈 값이면 `null`. `export const KAKAO_KEY_MISSING_MESSAGE = '카카오맵 키가 설정되지 않았습니다 (.env.local의 NEXT_PUBLIC_KAKAO_MAP_JS_KEY)'`
- 주의: Next는 `NEXT_PUBLIC_*`를 `process.env.NEXT_PUBLIC_KAKAO_MAP_JS_KEY`처럼 **정적 접근**할 때만 브라우저 번들에 넣는다. `process.env[name]` 동적 접근 금지. 서버 전용 키(Supabase 등)는 이번 범위에서 읽지 않음 — 해당 단계에서 이 파일에 추가

- [ ] **Step 1: 실패하는 테스트** (`vi.stubEnv` 사용, 각 테스트 후 `vi.unstubAllEnvs()`)
  - 값 `'abc123'` → `getKakaoJsKey() === 'abc123'`
  - 값 `''` → `null`
  - 값 `'   '` → `null`
- [ ] **Step 2:** `npm test` → FAIL
- [ ] **Step 3:** 구현
- [ ] **Step 4:** `npm test` → PASS
- [ ] **Step 5:** 커밋 `feat: add env module for Kakao JS key`

### Task 4: 지도 화면과 마커

**Files:**
- Create: `components/KakaoMap.tsx`, `components/KakaoMap.module.css`, `components/MapView.tsx`, `components/MapView.module.css`, `types/kakao.d.ts`
- Modify: `app/page.tsx`, `app/globals.css`

**Interfaces:**
- Consumes: `getPlaces(): Promise<Place[]>`(Task 2), `getKakaoJsKey()`, `KAKAO_KEY_MISSING_MESSAGE`(Task 3)
- Produces:
  - `app/page.tsx`(서버, async): `const places = await getPlaces()` → `<MapView places={places} />`
  - `MapView({ places }: { places: Place[] })`: 좌측 패널 + `<KakaoMap places={places} />`
  - `KakaoMap({ places }: { places: Place[] })`: `'use client'`. 지도 컨테이너에 `data-marker-count={생성된 마커 수}` 속성(확인용)
  - `types/kakao.d.ts`: `declare global { interface Window { kakao: any } }` 수준의 최소 선언

- [ ] **Step 1:** `KakaoMap` 구현
  - 키가 `null`이면 SDK를 로드하지 않고 `KAKAO_KEY_MISSING_MESSAGE` 표시
  - `next/script`로 `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${key}&autoload=false` 로드, `onLoad`에서 `kakao.maps.load(...)`. `onError` 시 Review Focus 2의 문구 표시
  - 지도 생성은 `useRef`로 한 번만(Strict Mode 이중 실행 대비: 이미 만든 map이 있으면 재생성하지 않고, cleanup에서 마커 `setMap(null)`)
  - 각 place → `new kakao.maps.Marker({ position, title: place.name, map })`, 모든 좌표로 `LatLngBounds` 확장 후 `map.setBounds(bounds)`
  - 컨테이너는 부모를 100% 채움
- [ ] **Step 2:** `MapView` + CSS — 데스크톱: 좌측 패널 폭 320px, 지도 나머지, 전체 높이 `100dvh`. `@media (max-width: 767px)`: 세로 배치, 상단 바 높이 56px. 패널 문구: "나만의카페지도", `카페 ${places.length}곳`
- [ ] **Step 3:** `app/page.tsx` 교체, `globals.css`에 `html, body { margin:0; height:100% }`
- [ ] **Step 4:** 확인 (`npm run dev`, 브라우저 `http://localhost:5500`)
  - 마커 9개 보이고 송파·강남 범위로 맞춰짐, 마커에 마우스 올리면 카페 이름
  - 지도 컨테이너 `data-marker-count="9"` (개발 모드 = Strict Mode에서도 9)
  - 콘솔 오류 없음
  - 375px 폭: 상단 바 + 지도, 가로 스크롤 없음
  - `.env.local`의 키를 잠시 비우고 서버 재시작 → 키 누락 문구 표시. 확인 후 원래 값으로 되돌림
- [ ] **Step 5:** `npm run lint`, `npm test`, `npm run build` → 모두 통과
- [ ] **Step 6:** 커밋 `feat: show cafes as markers on Kakao map`
