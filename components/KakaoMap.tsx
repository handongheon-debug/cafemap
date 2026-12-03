"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { getKakaoJsKey, KAKAO_KEY_MISSING_MESSAGE } from "@/lib/env";
import type { Place } from "@/types/place";
import styles from "./KakaoMap.module.css";

const SDK_LOAD_FAILED_MESSAGE =
  "카카오맵을 불러오지 못했습니다. 카카오 디벨로퍼스에 http://localhost:5500 도메인이 등록됐는지 확인하세요";

type Status = "loading" | "ready" | "error";

export default function KakaoMap({ places }: { places: Place[] }) {
  const appKey = getKakaoJsKey();
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [markerCount, setMarkerCount] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (status !== "ready" || !container) return;

    const { maps } = window.kakao;
    const map = new maps.Map(container, {
      center: new maps.LatLng(37.5665, 126.978),
      level: 6,
    });

    const bounds = new maps.LatLngBounds();
    const markers = places.map((place) => {
      const position = new maps.LatLng(place.lat, place.lng);
      bounds.extend(position);
      return new maps.Marker({ map, position, title: place.name });
    });
    if (markers.length > 0) map.setBounds(bounds);
    setMarkerCount(markers.length);

    // Strict Mode에서 effect가 두 번 돌아도 지도·마커가 겹치지 않도록 정리
    return () => {
      markers.forEach((marker) => marker.setMap(null));
      container.innerHTML = "";
      setMarkerCount(0);
    };
  }, [status, places]);

  if (!appKey) {
    return <div className={styles.message}>{KAKAO_KEY_MISSING_MESSAGE}</div>;
  }

  return (
    <>
      <Script
        src={`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${appKey}&autoload=false`}
        onReady={() => window.kakao.maps.load(() => setStatus("ready"))}
        onError={() => setStatus("error")}
      />
      {status === "error" ? (
        <div className={styles.message}>{SDK_LOAD_FAILED_MESSAGE}</div>
      ) : (
        <div
          ref={containerRef}
          className={styles.map}
          data-marker-count={markerCount}
          aria-label="카페 지도"
        />
      )}
    </>
  );
}
