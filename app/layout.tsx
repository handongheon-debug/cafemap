import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "나만의카페지도",
  description: "노트북 작업하기 좋은 카페를 지도에서 찾기",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
