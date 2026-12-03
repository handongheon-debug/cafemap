// 카카오맵 JS SDK는 공식 타입이 없어 최소한으로만 선언한다.
/* eslint-disable @typescript-eslint/no-explicit-any */

declare global {
  interface Window {
    kakao: any;
  }
}

export {};
