// places 테이블 / data/cafes.json 한 항목의 모양 (docs/db-schema.md 기준)

export type Outlet = "many" | "some" | "none";
export type Noise = "quiet" | "normal" | "loud";
export type WorkFit = "good" | "ok" | "bad";

export interface Place {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  naver_place_url: string;
  open_time: string; // HH:MM
  close_time: string; // HH:MM, open_time 이하면 다음 날 마감
  is_24h: boolean;
  iced_americano_price: number;
  outlet: Outlet;
  wifi: boolean;
  noise: Noise;
  work_fit: WorkFit;
  tags: string[];
  photos?: string[];
}
