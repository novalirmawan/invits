import type { MapPin } from "./event-input";

// Layanan gratis OpenStreetMap, dengan batas pemakaian wajar: pencarian paling
// banyak 1 kali per detik dan tidak boleh di setiap huruf yang diketik. Ganti
// di sini kalau nanti memakai penyedia lain.
export const tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const tileAttribution =
  '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

const searchUrl = "https://nominatim.openstreetmap.org/search";

export type Place = { id: string; label: string; pin: MapPin };

export async function searchPlaces(query: string): Promise<Place[]> {
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    limit: "5",
    countrycodes: "id",
    "accept-language": "id",
  });
  const response = await fetch(`${searchUrl}?${params}`);
  if (!response.ok) throw new Error(`Pencarian gagal: ${response.status}`);

  const results: {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
  }[] = await response.json();
  return results.map((result) => ({
    id: String(result.place_id),
    label: result.display_name,
    pin: { lat: Number(result.lat), lng: Number(result.lon) },
  }));
}
