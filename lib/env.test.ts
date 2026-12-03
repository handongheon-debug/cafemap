import { afterEach, describe, expect, it, vi } from "vitest";
import { getKakaoJsKey } from "@/lib/env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getKakaoJsKey", () => {
  it("returns the key when set", () => {
    vi.stubEnv("NEXT_PUBLIC_KAKAO_MAP_JS_KEY", "abc123");
    expect(getKakaoJsKey()).toBe("abc123");
  });

  it("returns null when empty", () => {
    vi.stubEnv("NEXT_PUBLIC_KAKAO_MAP_JS_KEY", "");
    expect(getKakaoJsKey()).toBeNull();
  });

  it("returns null when only whitespace", () => {
    vi.stubEnv("NEXT_PUBLIC_KAKAO_MAP_JS_KEY", "   ");
    expect(getKakaoJsKey()).toBeNull();
  });
});
