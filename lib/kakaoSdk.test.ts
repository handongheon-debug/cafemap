import { afterEach, describe, expect, it, vi } from "vitest";
import { initKakaoMaps } from "@/lib/kakaoSdk";

afterEach(() => {
  vi.useRealTimers();
});

describe("initKakaoMaps", () => {
  it("calls onReady when kakao.maps.load completes", () => {
    const onReady = vi.fn();
    const onError = vi.fn();
    const win = { kakao: { maps: { load: (cb: () => void) => cb() } } };
    initKakaoMaps(win, { onReady, onError, timeoutMs: 1000 });
    expect(onReady).toHaveBeenCalledOnce();
    expect(onError).not.toHaveBeenCalled();
  });

  it("calls onError when window.kakao is missing", () => {
    const onReady = vi.fn();
    const onError = vi.fn();
    initKakaoMaps({}, { onReady, onError, timeoutMs: 1000 });
    expect(onError).toHaveBeenCalledOnce();
    expect(onReady).not.toHaveBeenCalled();
  });

  it("calls onError when kakao.maps.load never calls back before timeout", () => {
    vi.useFakeTimers();
    const onReady = vi.fn();
    const onError = vi.fn();
    const win = { kakao: { maps: { load: () => {} } } };
    initKakaoMaps(win, { onReady, onError, timeoutMs: 1000 });
    vi.advanceTimersByTime(1000);
    expect(onError).toHaveBeenCalledOnce();
    expect(onReady).not.toHaveBeenCalled();
  });

  it("does not call onError after cancel", () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    const win = { kakao: { maps: { load: () => {} } } };
    const cancel = initKakaoMaps(win, { onReady: vi.fn(), onError, timeoutMs: 1000 });
    cancel();
    vi.advanceTimersByTime(1000);
    expect(onError).not.toHaveBeenCalled();
  });
});
