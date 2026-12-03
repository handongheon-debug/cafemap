# DB 스키마 (Supabase / Postgres)

> 기준 데이터: `data/cafes.json` (9곳) · 범위: `docs/scope.md`
> 갱신: 2026-12-03

## 파일

| 파일 | 내용 |
|---|---|
| `supabase/migrations/20261203000000_create_places.sql` | enum, `places` 테이블, 인덱스, `updated_at` 트리거, RLS |
| `supabase/migrations/20261203000100_seed_places.sql` | `cafes.json` 9곳 insert (**자동 생성**, 직접 고치지 말 것) |
| `scripts/generate-places-seed.mjs` | `cafes.json` → seed SQL 생성기 |

`cafes.json`을 고쳤다면 `node scripts/generate-places-seed.mjs`로 seed SQL을 다시 만든다.
seed는 `on conflict (id) do update`라서 다시 실행해도 중복이 생기지 않고, `photos`는 덮어쓰지 않는다.

## places 컬럼

| JSON 필드 | 컬럼 | 타입 | 비고 |
|---|---|---|---|
| `id` | `id` | `text` PK | `cafe-001` 그대로. 새 장소는 기본값 UUID 문자열 |
| `name`, `address` | 동일 | `text` not null | |
| `lat`, `lng` | 동일 | `double precision` | 범위 CHECK |
| `naver_place_url` | 동일 | `text` UNIQUE | 중복 장소 방지 |
| `open_time`, `close_time` | 동일 | `time` | `close_time <= open_time`이면 다음 날 마감 (`00:00`, `02:00`) |
| `is_24h` | 동일 | `boolean` | |
| `iced_americano_price` | 동일 | `integer` | 원 단위, ≥ 0 |
| `outlet` | 동일 | `outlet_level` | `none` / `some` / `many` |
| `wifi` | 동일 | `boolean` | null = 모름 |
| `noise` | 동일 | `noise_level` | `quiet` / `normal` / `loud` |
| `work_fit` | 동일 | `work_fit_level` | `bad` / `ok` / `good` |
| `tags` | 동일 | `text[]` | GIN 인덱스 |
| — | `photos` | `text[]` | Storage `place-images` URL (사진 작업 때 채움) |
| — | `category` | `text` | 기본 `cafe` |
| — | `status` | `place_status` | `draft` / `published` / `hidden`, 기본 `published` |
| — | `created_at`, `updated_at` | `timestamptz` | `updated_at`은 트리거로 갱신 |

## 권한 (RLS)

- `anon`, `authenticated`: `status = 'published'`인 행만 SELECT.
- 쓰기 정책 없음 → INSERT/UPDATE/DELETE는 service_role(대시보드 SQL Editor, CLI)만 가능.

## Supabase 프로젝트를 만든 뒤 적용 방법

**A. Supabase CLI**
```powershell
npx supabase login
```
```powershell
npx supabase link --project-ref <프로젝트-ref>
```
```powershell
npx supabase db push
```

**B. 대시보드** — SQL Editor에서 두 마이그레이션 파일을 순서대로(`…000000` → `…000100`) 붙여넣어 실행.

적용 후 확인:
```sql
select count(*) from public.places;            -- 9
select id, name, open_time, close_time from public.places order by id;
```

## 나중에 (지금은 구현하지 않음)

- **사용자 제보** — `place_reports` 테이블(제보 내용 `payload jsonb`, `status` pending/approved/rejected, `reporter_id`)을 추가하고, 승인된 제보를 `places`에 넣는다. `places`에는 이때 `source`(seed/report/admin), `created_by` 컬럼을 추가한다. 지금 있는 `status`와 `naver_place_url` UNIQUE를 그대로 쓰면 된다.
- 사진에 순서·캡션이 필요해지면 `place_photos` 테이블로 분리.
- 요일별 영업시간이 필요하면 `opening_hours` 테이블로 분리.
- 장소가 많아지면 PostGIS `geography(Point)` + GiST 인덱스로 전환.
