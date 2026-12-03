# 나만의카페지도 — 프로젝트 구조 & 첫 구현 설계

> 작성: 2026-12-03 · 상위 문서: `docs/scope.md`

## 목적
노트북 작업하기 좋은 카페를 지도에서 찾는 웹 서비스의 뼈대를 잡는다.
첫 구현의 완료 기준은 **`data/cafes.json`을 읽어 카카오맵 위에 마커 9개를 띄우는 것**이다.

## 목표 / 비목표
- 목표: Next.js + TypeScript 프로젝트 생성, 포트 5500, 모든 키를 `.env.local`에서 관리, 지도 + 마커 표시
- 비목표(이번엔 안 함): 마커 클릭 상세 정보, Supabase 이전, 사진, 로그인, 제보, 필터 — `scope.md` 순서대로 다음 단계에서
- 실패로 볼 것: 키가 코드나 Git에 들어감 / 데이터 읽는 코드가 여러 곳에 흩어져 Supabase 전환 때 여러 파일을 고쳐야 함

## 제약
- 프로젝트 위치: 현재 폴더(`OneDrive\바탕 화면\template\template`) 유지 — 사용자 결정
  - OneDrive가 `node_modules`·`.next`를 동기화하므로 설치·빌드가 느리거나 파일 잠금 오류가 날 수 있다. 생기면 동기화 일시 중지로 대응
- 개발 서버 `http://localhost:5500` — 카카오 디벨로퍼스 JS SDK 도메인에 등록 필요(사람이 할 일)

## 접근 방식 (검토한 것)
| 안 | 내용 | 판단 |
|---|---|---|
| **A. 서버에서 읽고 클라이언트 지도에 전달** | 서버 컴포넌트(`app/page.tsx`)가 `getPlaces()`로 데이터를 읽어 클라이언트 컴포넌트 `KakaoMap`에 props로 넘김. SDK는 `next/script`로 직접 로드 | **채택** — 단계가 가장 적고, `getPlaces()`만 바꾸면 Supabase로 전환됨 |
| B. API 라우트 경유 | `/api/places`를 만들고 브라우저가 fetch | 지금은 불필요한 왕복. 제보 기능(쓰기) 때 필요해지면 추가 |
| C. `react-kakao-maps-sdk` 라이브러리 | 마커를 JSX로 작성 | 편하지만 의존성 추가. 마커에 사진 넣기 등 커스텀이 많아질 예정이라 SDK 직접 사용 (Claude 판단) |

## 구조
```
template/                (Next.js 루트 = 현재 폴더)
├─ app/
│  ├─ layout.tsx
│  ├─ page.tsx           getPlaces() → <MapView places=…/>
│  └─ globals.css
├─ components/
│  ├─ MapView.tsx        좌측 패널 자리 + 지도 영역 배치
│  └─ KakaoMap.tsx       'use client' — SDK 로드, 지도 생성, 마커 표시
├─ lib/
│  ├─ env.ts             환경변수를 한 곳에서 읽고, 빠진 키는 명확한 에러로 알림
│  └─ places.ts          getPlaces(): Place[] — 지금은 data/cafes.json
├─ types/place.ts        Place 타입 (scope.md의 places 필드 기준)
├─ data/cafes.json       (기존)
├─ images/               (기존, 4단계에서 Storage로 이동)
├─ docs/                 (기존)
├─ .env.local            실제 값 (Git 제외)
├─ .env.example          키 이름만 있는 견본 (Git 포함)
└─ .gitignore            .env*.local, node_modules, .next
```

## 세부 결정 (Claude 판단, 수정 가능)
- Next.js 최신 안정 버전, App Router, `src/` 폴더 없이, ESLint 포함, Tailwind는 쓰지 않고 CSS Modules
- 실행: `npm run dev` = `next dev -p 5500`
- 지도 초기 위치: 마커 전체가 보이도록 `LatLngBounds`로 자동 맞춤
- 마커: 카카오 기본 마커, 마우스를 올리면 카페 이름 표시(title)
- 좌측 패널: 서비스 이름과 카페 개수만 보여주는 빈 자리(로그인 버튼은 5단계)
- 화면: 데스크톱은 좌측 패널 + 지도, 모바일 폭에서는 패널을 위쪽 얇은 바로
- `outlet`/`noise`/`work_fit` enum: 데이터에 나온 값(`many|some`, `quiet|normal`, `good|ok`)에 `none`/`loud`/`bad`를 더해 타입 정의
- Git 저장소를 만들고 단계마다 커밋 (GitHub 연결은 6단계)

## 구현하는 사람에게 남긴 것
- create-next-app은 비어 있지 않은 폴더에서 거부될 수 있으므로, 임시 폴더에서 생성 후 옮기거나 수동으로 구성
- SDK 로드 실패(키 없음/도메인 미등록) 시 지도 자리에 원인 안내 문구 표시
