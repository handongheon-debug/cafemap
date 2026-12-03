-- places: 지도에 표시되는 장소 (data/cafes.json 객체 1개 = 1 row)
-- 사용자 제보(place_reports)는 아직 구현하지 않는다.

-- ============ ENUM ============
create type public.outlet_level   as enum ('none', 'some', 'many');
create type public.noise_level    as enum ('quiet', 'normal', 'loud');
create type public.work_fit_level as enum ('bad', 'ok', 'good');
create type public.place_status   as enum ('draft', 'published', 'hidden');

-- ============ places ============
create table public.places (
  id                    text primary key default gen_random_uuid()::text,
  category              text not null default 'cafe',
  name                  text not null,
  address               text not null,
  lat                   double precision not null check (lat between -90 and 90),
  lng                   double precision not null check (lng between -180 and 180),
  naver_place_url       text unique,

  -- close_time <= open_time 이면 자정을 넘겨 다음 날 마감으로 해석한다.
  open_time             time,
  close_time            time,
  is_24h                boolean not null default false,

  iced_americano_price  integer check (iced_americano_price >= 0),
  outlet                public.outlet_level,
  wifi                  boolean,              -- null = 모름
  noise                 public.noise_level,
  work_fit              public.work_fit_level,
  tags                  text[] not null default '{}',
  photos                text[] not null default '{}',  -- Storage place-images URL

  status                public.place_status not null default 'published',
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index places_status_idx  on public.places (status);
create index places_lat_lng_idx on public.places (lat, lng);
create index places_tags_idx    on public.places using gin (tags);

-- ============ updated_at 자동 갱신 ============
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger places_set_updated_at
  before update on public.places
  for each row execute function public.set_updated_at();

-- ============ RLS ============
-- 누구나 공개된 장소만 읽을 수 있다. 쓰기 정책은 없으므로 service_role만 쓸 수 있다.
alter table public.places enable row level security;

create policy "places public read"
  on public.places for select
  to anon, authenticated
  using (status = 'published');
