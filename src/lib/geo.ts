export const DELHI_NCR_CITIES = [
  "Delhi",
  "Gurugram",
  "Noida",
  "Greater Noida",
  "Ghaziabad",
  "Faridabad",
  "Meerut",
] as const;

export type DelhiNcrCity = (typeof DELHI_NCR_CITIES)[number];

export function isDelhiNcrCity(city: string): boolean {
  const normalized = city.trim().toLowerCase();
  return DELHI_NCR_CITIES.some((c) => c.toLowerCase() === normalized);
}

export interface LandmarkPoint {
  id: string;
  name: string;
  city: DelhiNcrCity;
  category: "COLLEGE" | "OFFICE" | "METRO";
  lat: number;
  lng: number;
}

export const POPULAR_LANDMARKS: LandmarkPoint[] = [
  // Delhi
  { id: "du-north-delhi", name: "Delhi University (North Campus)", city: "Delhi", category: "COLLEGE", lat: 28.6889, lng: 77.2098 },
  { id: "mukherjee-nagar-delhi", name: "Mukherjee Nagar Coaching Hub", city: "Delhi", category: "COLLEGE", lat: 28.7097, lng: 77.2111 },
  { id: "iit-hauz-khas-delhi", name: "IIT Delhi / Hauz Khas Metro", city: "Delhi", category: "COLLEGE", lat: 28.545, lng: 77.1926 },
  { id: "laxmi-nagar-delhi", name: "Laxmi Nagar Metro Hub", city: "Delhi", category: "METRO", lat: 28.6305, lng: 77.2773 },
  // Gurugram
  { id: "cyber-city-ggn", name: "DLF Cyber City (Phase 2 & 3)", city: "Gurugram", category: "OFFICE", lat: 28.495, lng: 77.0895 },
  { id: "udyog-vihar-ggn", name: "Udyog Vihar Phase IV", city: "Gurugram", category: "OFFICE", lat: 28.5015, lng: 77.0812 },
  { id: "huda-metro-ggn", name: "Millennium City Centre (HUDA) Metro", city: "Gurugram", category: "METRO", lat: 28.4593, lng: 77.0724 },
  { id: "mdi-ggn", name: "MDI Gurugram (Sector 17)", city: "Gurugram", category: "COLLEGE", lat: 28.4769, lng: 77.0585 },
  { id: "sohna-road-ggn", name: "Sohna Road / Candor TechSpace", city: "Gurugram", category: "OFFICE", lat: 28.4225, lng: 77.0372 },
  { id: "sector-14-ggn", name: "Sector 14 HUDA Market", city: "Gurugram", category: "OFFICE", lat: 28.4721, lng: 77.0439 },
  // Noida
  { id: "sec62-noida", name: "Noida Sector 62 IT Hub / JIIT", city: "Noida", category: "OFFICE", lat: 28.6279, lng: 77.3649 },
  { id: "amity-noida", name: "Amity University (Sector 125/126)", city: "Noida", category: "COLLEGE", lat: 28.5442, lng: 77.333 },
  // Greater Noida
  { id: "kp2-gnoida", name: "Knowledge Park II & III (Sharda / Galgotias)", city: "Greater Noida", category: "COLLEGE", lat: 28.4671, lng: 77.4981 },
  // Ghaziabad
  { id: "indirapuram-gzb", name: "Indirapuram / Vaishali Metro", city: "Ghaziabad", category: "METRO", lat: 28.6418, lng: 77.3587 },
  // Faridabad
  { id: "sec15-fbd", name: "Sector 15 / Bata Chowk Metro", city: "Faridabad", category: "METRO", lat: 28.3964, lng: 77.3204 },
  // Meerut (NCR)
  { id: "miet-meerut", name: "MIET (Meerut Institute of Engineering & Technology)", city: "Meerut", category: "COLLEGE", lat: 28.9735, lng: 77.6416 },
  { id: "ccsu-meerut", name: "CCS University (CCSU)", city: "Meerut", category: "COLLEGE", lat: 28.9698, lng: 77.7413 },
  { id: "subharti-meerut", name: "Subharti University", city: "Meerut", category: "COLLEGE", lat: 28.9631, lng: 77.6285 },
  { id: "shastri-nagar-meerut", name: "Shastri Nagar Market", city: "Meerut", category: "OFFICE", lat: 28.9585, lng: 77.7351 },
  { id: "modipuram-meerut", name: "Modipuram / Pallavpuram Hub", city: "Meerut", category: "OFFICE", lat: 29.0631, lng: 77.7052 },
];

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export function findLandmarkByName(query?: string): LandmarkPoint | undefined {
  if (!query) return undefined;
  const q = query.trim().toLowerCase();
  return POPULAR_LANDMARKS.find(
    (l) => l.id === q || l.name.toLowerCase().includes(q) || q.includes(l.name.toLowerCase().split(" ")[0])
  );
}
