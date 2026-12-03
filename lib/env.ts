// 환경변수를 읽는 유일한 곳. 값은 모두 .env.local에서 관리한다.
//
// 주의: Next.js는 NEXT_PUBLIC_* 값을 `process.env.NEXT_PUBLIC_이름` 형태로
// 직접 적었을 때만 브라우저 번들에 넣는다. process.env[name] 같은 동적 접근 금지.
// 서버 전용 키(Supabase 등)는 해당 기능을 만들 때 여기에 추가한다.

export const KAKAO_KEY_MISSING_MESSAGE =
  "카카오맵 키가 설정되지 않았습니다 (.env.local의 NEXT_PUBLIC_KAKAO_MAP_JS_KEY)";

function clean(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function getKakaoJsKey(): string | null {
  return clean(process.env.NEXT_PUBLIC_KAKAO_MAP_JS_KEY);
}
