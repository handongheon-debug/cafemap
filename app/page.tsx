import MapView from "@/components/MapView";
import { getPlaces } from "@/lib/places";

export default async function Home() {
  const places = await getPlaces();
  return <MapView places={places} />;
}
