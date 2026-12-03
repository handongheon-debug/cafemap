// 카카오맵 SDK 초기화. 스크립트가 받아진 뒤에도 실패할 수 있는 경우
// (window.kakao 없음, kakao.maps.load가 끝나지 않음)를 onError로 모은다.

interface KakaoWindowLike {
  kakao?: { maps?: { load?: (callback: () => void) => void } };
}

interface InitOptions {
  onReady: () => void;
  onError: () => void;
  timeoutMs: number;
}

/** 초기화를 시작하고, 중단 함수를 돌려준다. onReady/onError 중 하나만 한 번 호출된다. */
export function initKakaoMaps(win: KakaoWindowLike, options: InitOptions): () => void {
  let settled = false;
  const settle = (callback: () => void) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    callback();
  };

  const timer = setTimeout(() => settle(options.onError), options.timeoutMs);

  try {
    const load = win.kakao?.maps?.load;
    if (typeof load !== "function") throw new Error("kakao.maps.load 없음");
    load(() => settle(options.onReady));
  } catch {
    settle(options.onError);
  }

  return () => {
    settled = true;
    clearTimeout(timer);
  };
}
