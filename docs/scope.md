# 나만의카페지도 MVP 범위 정리

> 노트북 작업하기 좋은 카페를 지도에서 찾는 서비스
> 최종 갱신: 2026-12-03

## 합의된 전제

| 항목 | 결정 |
|---|---|
| **1차 목표** | 지도에서 작업하기 좋은 카페를 찾고, 로그인까지 되는 MVP를 배포한다 |
| **데이터 수급** | 운영자 시드 데이터(`data/cafes.json`, 송파·강남 일대 9곳)로 시작 → Supabase DB로 이전. 사용자 제보는 다음 단계 |
| **플랫폼** | 웹 (데스크톱 + 모바일 웹) |
| **기술 스택** | Next.js + TypeScript, 카카오맵 JavaScript SDK, Supabase(DB·Storage·Auth), Vercel 배포 |
| **개발 서버** | `http://localhost:5500` |
| **키 관리** | 모든 키는 `.env.local`에서 관리하고 Git에 올리지 않는다 |

---

## ✅ 이번 구현에서 다룰 기능 (순서대로)

1. **지도 기반 카페 탐색** — `data/cafes.json`을 읽어 카카오맵 위에 마커로 표시한다.
2. **카페 상세 정보** — 마커 클릭 시 이름, 주소, 영업시간, 콘센트, 와이파이, 소음, 작업 적합도, 태그, 아메리카노 가격, 네이버 지도 링크를 보여준다.
3. **데이터베이스 이전** — `cafes.json`을 Supabase `places` 테이블로 옮기고(마이그레이션), 서비스가 DB에서 읽도록 바꾼다.
4. **카페 사진** — `images/` 폴더의 사진을 Supabase Storage(`place-images` 버킷)에 올리고 `places.photos`(URL 배열)에 연결한다.
   - 마커에 대표 사진을 작게 표시
   - 상세 화면: 데스크톱은 우측 패널, 모바일은 화면 폭에 맞춤
   - 여러 장이면 좌우 슬라이드 + 우측 하단에 `번호 / 전체`
   - 사진이 없는 장소는 빈 상태로 처리
5. **카카오 로그인** — Supabase Auth의 Kakao provider로 로그인한다. 좌측 패널 하단에 로그인 버튼, 로그인 후에는 같은 자리에 사용자 정보를 보여준다.
6. **배포** — GitHub(main 브랜치) → Vercel. 배포 주소를 카카오 JS SDK 도메인과 Supabase Redirect URLs에 등록한다.

---

## ⏸️ 지금은 미뤄도 되는 기능

- **사용자 장소 제보 / 수정 요청** — 스키마는 나중에 제보로 장소가 추가될 수 있도록 고려하되, 기능은 아직 구현하지 않는다.
- **관리자 화면** — 제보 승인, 장소 추가·수정
- **북마크(즐겨찾기), 리뷰**
- **필터 / 정렬 / 리스트 뷰** — 콘센트, 와이파이, 소음, 작업 적합도 기준
- **AI 카페 추천 챗봇** (OpenAI API)
- **실시간 혼잡도·좌석 정보, 커스텀 도메인, 사용자 행동 분석**

---

## 📍 장소 데이터 (`places` 테이블 기준)

`data/cafes.json`의 객체 하나가 `places` 테이블의 한 줄(row)이 된다.

| 필드 | 타입 | 값 / 비고 |
|---|---|---|
| `id` | text | 예: `cafe-001` |
| `name` / `address` | text | 지도·카드에 표시 |
| `lat` / `lng` | number | 마커 위치 |
| `naver_place_url` | text | 외부 상세 링크 |
| `open_time` / `close_time` | text (`HH:MM`) | 영업시간 |
| `is_24h` | boolean | 24시간 운영 여부 |
| `iced_americano_price` | number | 가격 감각 |
| `outlet` | enum | `many` / `some` / … (콘센트) |
| `wifi` | boolean | 와이파이 |
| `noise` | enum | `quiet` / `normal` / … (소음) |
| `work_fit` | enum | `good` / `ok` / … (작업 적합도) |
| `tags` | text[] | 짧은 특징 목록 |
| `photos` | text[] | Storage 이미지 URL (4번 기능에서 추가) |

---

## 🔑 외부 서비스 설정 (코드 밖에서 사람이 하는 일)

| 서비스 | 설정 |
|---|---|
| 카카오 디벨로퍼스 | JavaScript 키 발급, JS SDK 도메인 등록(`http://localhost:5500`, 배포 주소), 카카오 로그인 ON, 동의항목(이메일), REST API 키·클라이언트 시크릿 |
| Supabase | 프로젝트 생성(Enable automatic RLS), `place-images` 공개 버킷, Kakao provider, Redirect URLs(`http://localhost:5500/**`, 배포 주소) |
| GitHub | 비공개 저장소, 기본 브랜치 `main` |
| Vercel | 저장소 Import, `.env.local`과 같은 환경변수 등록 |

---

## ❓ 진행하면서 확인할 것

1. **RLS** — `places`는 누구나 읽을 수 있어야 한다(공개 SELECT). 쓰기는 아직 열지 않는다.
2. **사진 매칭** — Storage 파일 이름으로 장소를 추정하되, 애매한 것은 사람에게 확인받는다.
3. **로그인 이메일** — 카카오 동의항목에 카카오계정(이메일)이 없으면 Supabase 로그인이 실패할 수 있다.
