// data/cafes.json → supabase/migrations/20261203000100_seed_places.sql
// 사용법: node scripts/generate-places-seed.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cafes = JSON.parse(readFileSync(join(root, 'data/cafes.json'), 'utf8'));
const out = join(root, 'supabase/migrations/20261203000100_seed_places.sql');

const str = (v) => (v == null ? 'null' : `'${String(v).replaceAll("'", "''")}'`);
const num = (v) => (v == null ? 'null' : Number.isFinite(v) ? String(v) : fail(`not a number: ${v}`));
const bool = (v) => (v == null ? 'null' : v ? 'true' : 'false');
const arr = (v) => `array[${(v ?? []).map(str).join(', ')}]::text[]`;
function fail(msg) { throw new Error(msg); }

const columns = [
  'id', 'name', 'address', 'lat', 'lng', 'naver_place_url',
  'open_time', 'close_time', 'is_24h', 'iced_americano_price',
  'outlet', 'wifi', 'noise', 'work_fit', 'tags',
];

const rows = cafes.map((c) => {
  if (!c.id || !c.name) fail(`id/name missing: ${JSON.stringify(c)}`);
  return `  (${[
    str(c.id), str(c.name), str(c.address), num(c.lat), num(c.lng), str(c.naver_place_url),
    str(c.open_time), str(c.close_time), bool(c.is_24h), num(c.iced_americano_price),
    str(c.outlet), bool(c.wifi), str(c.noise), str(c.work_fit), arr(c.tags),
  ].join(', ')})`;
});

const updates = columns
  .filter((col) => col !== 'id')
  .map((col) => `  ${col} = excluded.${col}`)
  .join(',\n');

const sql = `-- 자동 생성 파일: node scripts/generate-places-seed.mjs
-- 원본: data/cafes.json (${cafes.length}곳). 다시 실행해도 같은 id는 덮어쓴다(photos는 유지).

insert into public.places (
  ${columns.join(', ')}
) values
${rows.join(',\n')}
on conflict (id) do update set
${updates};
`;

writeFileSync(out, sql);
console.log(`wrote ${cafes.length} rows → ${out}`);
