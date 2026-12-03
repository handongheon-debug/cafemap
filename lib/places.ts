// 장소 데이터를 읽는 유일한 통로.
// 지금은 data/cafes.json, Supabase로 옮길 때는 getPlaces() 안만 바꾼다.

import cafes from "@/data/cafes.json";
import type { Place } from "@/types/place";

function isValidCoordinate(value: unknown, limit: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && Math.abs(value) <= limit;
}

function isPlace(item: unknown): item is Place {
  if (typeof item !== "object" || item === null) return false;
  const p = item as Record<string, unknown>;
  return (
    typeof p.id === "string" &&
    typeof p.name === "string" &&
    isValidCoordinate(p.lat, 90) &&
    isValidCoordinate(p.lng, 180)
  );
}

export function parsePlaces(raw: unknown): Place[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item) => {
    if (isPlace(item)) return true;
    const id = (item as { id?: unknown } | null)?.id ?? "(id 없음)";
    console.warn(`[places] 잘못된 데이터라 건너뜀: ${String(id)}`);
    return false;
  });
}

export async function getPlaces(): Promise<Place[]> {
  return parsePlaces(cafes);
}
