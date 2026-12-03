import { describe, expect, it, vi } from "vitest";
import { getPlaces, parsePlaces } from "@/lib/places";

const valid = {
  id: "cafe-001",
  name: "나루터",
  address: "서울 송파구 백제고분로41길 19-1 2층",
  lat: 37.5077632,
  lng: 127.1072485,
  naver_place_url: "https://map.naver.com/p/entry/place/1747832649",
  open_time: "12:00",
  close_time: "00:00",
  is_24h: false,
  iced_americano_price: 4800,
  outlet: "many",
  wifi: true,
  noise: "quiet",
  work_fit: "good",
  tags: ["넓은매장"],
};

describe("getPlaces", () => {
  it("returns 9 cafes from data/cafes.json", async () => {
    const places = await getPlaces();
    expect(places).toHaveLength(9);
    expect(places[0].id).toBe("cafe-001");
    expect(places[0].name).toBe("나루터");
    expect(places[0].lat).toBe(37.5077632);
  });
});

describe("parsePlaces", () => {
  it("skips items with invalid coordinates", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const result = parsePlaces([
      valid,
      { ...valid, id: "x", lat: "abc" },
      { ...valid, id: "y", lng: 500 },
    ]);
    expect(result.map((p) => p.id)).toEqual(["cafe-001"]);
  });

  it("returns [] for non-array input", () => {
    expect(parsePlaces({})).toEqual([]);
  });
});
