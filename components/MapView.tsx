import KakaoMap from "@/components/KakaoMap";
import type { Place } from "@/types/place";
import styles from "./MapView.module.css";

export default function MapView({ places }: { places: Place[] }) {
  return (
    <div className={styles.layout}>
      <aside className={styles.panel}>
        <h1 className={styles.title}>나만의카페지도</h1>
        <p className={styles.count}>카페 {places.length}곳</p>
      </aside>
      <main className={styles.mapArea}>
        <KakaoMap places={places} />
      </main>
    </div>
  );
}
