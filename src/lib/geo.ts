export const POPULAR_INDIAN_CITIES = [
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "Gurugram",
  "Noida",
  "Pune",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Jaipur",
  "Greater Noida",
  "Ghaziabad",
  "Faridabad",
  "Meerut",
  "Chandigarh",
  "Ahmedabad",
  "Lucknow",
  "Indore",
] as const;

export const DELHI_NCR_CITIES = [
  "Delhi",
  "Gurugram",
  "Noida",
  "Greater Noida",
  "Ghaziabad",
  "Faridabad",
  "Meerut",
] as const;

export type PopularIndianCity = (typeof POPULAR_INDIAN_CITIES)[number];

export function isValidIndianCity(city: string): boolean {
  const cleaned = city.trim();
  return cleaned.length >= 2 && cleaned.length <= 60 && /^[A-Za-z][A-Za-z\s.\-()]{1,59}$/.test(cleaned);
}

/** @deprecated Use isValidIndianCity; kept for backward compatibility */
export function isDelhiNcrCity(city: string): boolean {
  return isValidIndianCity(city);
}

export interface CityMetadata {
  badge: string;
  hubs: string;
  lat: number;
  lng: number;
  defaultLandmark: string;
  defaultPincode: string;
}

export const INDIAN_CITY_METADATA: Record<string, CityMetadata> = {
  Bengaluru: {
    badge: "India's Tech Capital",
    hubs: "Indiranagar • Koramangala • Whitefield • HSR Layout",
    lat: 12.9716,
    lng: 77.5946,
    defaultLandmark: "Manyata / Koramangala Tech Corridor",
    defaultPincode: "560034",
  },
  Mumbai: {
    badge: "Financial & Media Hub",
    hubs: "Bandra West • Powai • Andheri • Lower Parel",
    lat: 19.076,
    lng: 72.8777,
    defaultLandmark: "Powai Hiranandani / Bandra Kurla Complex",
    defaultPincode: "400076",
  },
  Delhi: {
    badge: "Heritage & Campus",
    hubs: "Hauz Khas • Vasant Vihar • North Campus • Greater Kailash",
    lat: 28.6139,
    lng: 77.209,
    defaultLandmark: "Hauz Khas / IIT Delhi Metro",
    defaultPincode: "110016",
  },
  Gurugram: {
    badge: "Corporate & Luxury",
    hubs: "DLF Cyber City • Golf Course Road • Sector 45 • Sohna Road",
    lat: 28.495,
    lng: 77.0895,
    defaultLandmark: "DLF Cyber City (Phase 2 & 3)",
    defaultPincode: "122002",
  },
  Noida: {
    badge: "IT & Expressways",
    hubs: "Sector 62 • Sector 18 • Sector 126 • Sector 137",
    lat: 28.6279,
    lng: 77.3649,
    defaultLandmark: "Noida Sector 62 IT Hub",
    defaultPincode: "201309",
  },
  Pune: {
    badge: "IT & University City",
    hubs: "Koregaon Park • Hinjewadi • Viman Nagar • Baner",
    lat: 18.5204,
    lng: 73.8567,
    defaultLandmark: "Hinjewadi IT Park / Koregaon Park",
    defaultPincode: "411001",
  },
  Hyderabad: {
    badge: "Cyberabad Hub",
    hubs: "Gachibowli • Jubilee Hills • HITEC City • Kondapur",
    lat: 17.385,
    lng: 78.4867,
    defaultLandmark: "HITEC City / Gachibowli Financial District",
    defaultPincode: "500032",
  },
  Chennai: {
    badge: "OMR & Coastal Homes",
    hubs: "OMR Thoraipakkam • Adyar • Velachery • Anna Nagar",
    lat: 13.0827,
    lng: 80.2707,
    defaultLandmark: "IIT Madras / OMR Tech Corridor",
    defaultPincode: "600020",
  },
  Kolkata: {
    badge: "Cultural & Salt Lake",
    hubs: "Salt Lake Sector V • New Town • Ballygunge • Park Street",
    lat: 22.5726,
    lng: 88.3639,
    defaultLandmark: "Salt Lake Sector V IT Hub",
    defaultPincode: "700091",
  },
  Jaipur: {
    badge: "Pink City Residences",
    hubs: "Vaishali Nagar • Malviya Nagar • C-Scheme • Mansarovar",
    lat: 26.9124,
    lng: 75.7873,
    defaultLandmark: "Malviya Nagar / World Trade Park",
    defaultPincode: "302021",
  },
  "Greater Noida": {
    badge: "Knowledge Park",
    hubs: "Knowledge Park II & III • Alpha • Pari Chowk",
    lat: 28.4671,
    lng: 77.4981,
    defaultLandmark: "Knowledge Park II & III",
    defaultPincode: "201310",
  },
  Ghaziabad: {
    badge: "Metro Commuter Hub",
    hubs: "Indirapuram • Vaishali Metro • Raj Nagar Extension",
    lat: 28.6418,
    lng: 77.3587,
    defaultLandmark: "Indirapuram / Vaishali Metro",
    defaultPincode: "201014",
  },
  Faridabad: {
    badge: "Industrial & Residential",
    hubs: "Sector 15 • Bata Chowk • Greenfield Colony",
    lat: 28.3964,
    lng: 77.3204,
    defaultLandmark: "Sector 15 / Bata Chowk Metro",
    defaultPincode: "121007",
  },
  Meerut: {
    badge: "University & NCR Hub",
    hubs: "Modipuram • Shastri Nagar • Saket • Pallavpuram",
    lat: 28.9735,
    lng: 77.6416,
    defaultLandmark: "MIET / CCS University",
    defaultPincode: "250110",
  },
  Chandigarh: {
    badge: "Planned City Living",
    hubs: "Sector 17 • Sector 22 • Sector 34 • IT Park",
    lat: 30.7333,
    lng: 76.7794,
    defaultLandmark: "Panjab University / Chandigarh IT Park",
    defaultPincode: "160017",
  },
  Ahmedabad: {
    badge: "SG Highway & West Hub",
    hubs: "Prahlad Nagar • Satellite • Navrangpura • GIFT City",
    lat: 23.0225,
    lng: 72.5714,
    defaultLandmark: "SG Highway / IIM Ahmedabad",
    defaultPincode: "380015",
  },
  Lucknow: {
    badge: "Gomti Nagar & Smart City",
    hubs: "Gomti Nagar • Hazratganj • Indira Nagar • Aliganj",
    lat: 26.8467,
    lng: 80.9462,
    defaultLandmark: "Gomti Nagar Vibhuti Khand",
    defaultPincode: "226010",
  },
  Indore: {
    badge: "Cleanest City Residences",
    hubs: "Vijay Nagar • AB Road • Bhawarkua • Super Corridor",
    lat: 22.7196,
    lng: 75.8577,
    defaultLandmark: "Vijay Nagar / IIM Indore",
    defaultPincode: "452010",
  },
};

export interface LandmarkPoint {
  id: string;
  name: string;
  city: string;
  category: "COLLEGE" | "OFFICE" | "METRO";
  lat: number;
  lng: number;
}

export const POPULAR_LANDMARKS: LandmarkPoint[] = [
  // Bengaluru
  { id: "koramangala-blr", name: "Koramangala / Sony Signal Tech Hub", city: "Bengaluru", category: "OFFICE", lat: 12.9352, lng: 77.6245 },
  { id: "indiranagar-blr", name: "Indiranagar 100ft Road Metro", city: "Bengaluru", category: "METRO", lat: 12.9784, lng: 77.6408 },
  { id: "whitefield-blr", name: "Whitefield ITPL Tech Park", city: "Bengaluru", category: "OFFICE", lat: 12.985, lng: 77.7365 },
  // Mumbai
  { id: "powai-bom", name: "Powai Hiranandani / IIT Bombay", city: "Mumbai", category: "OFFICE", lat: 19.1197, lng: 72.9051 },
  { id: "bandra-bom", name: "Bandra West / BKC Corridor", city: "Mumbai", category: "OFFICE", lat: 19.0596, lng: 72.8295 },
  // Pune
  { id: "koregaon-pune", name: "Koregaon Park / Kalyani Nagar", city: "Pune", category: "OFFICE", lat: 18.5362, lng: 73.8939 },
  { id: "hinjewadi-pune", name: "Hinjewadi Rajiv Gandhi Infotech Park", city: "Pune", category: "OFFICE", lat: 18.5913, lng: 73.7389 },
  // Hyderabad
  { id: "gachibowli-hyd", name: "Gachibowli / Financial District", city: "Hyderabad", category: "OFFICE", lat: 17.4401, lng: 78.3489 },
  { id: "jubilee-hyd", name: "Jubilee Hills / HITEC City", city: "Hyderabad", category: "OFFICE", lat: 17.4319, lng: 78.4071 },
  // Jaipur
  { id: "vaishali-jpr", name: "Vaishali Nagar / Queens Road", city: "Jaipur", category: "OFFICE", lat: 26.9114, lng: 75.7438 },
  // Delhi
  { id: "du-north-delhi", name: "Delhi University (North Campus)", city: "Delhi", category: "COLLEGE", lat: 28.6889, lng: 77.2098 },
  { id: "iit-hauz-khas-delhi", name: "IIT Delhi / Hauz Khas Metro", city: "Delhi", category: "COLLEGE", lat: 28.545, lng: 77.1926 },
  // Gurugram
  { id: "cyber-city-ggn", name: "DLF Cyber City (Phase 2 & 3)", city: "Gurugram", category: "OFFICE", lat: 28.495, lng: 77.0895 },
  { id: "golf-course-ggn", name: "DLF Phase 4 / Golf Course Road", city: "Gurugram", category: "OFFICE", lat: 28.4677, lng: 77.0844 },
  { id: "huda-metro-ggn", name: "Millennium City Centre (HUDA) Metro", city: "Gurugram", category: "METRO", lat: 28.4593, lng: 77.0724 },
  // Noida & Greater Noida
  { id: "sec62-noida", name: "Noida Sector 62 IT Hub / JIIT", city: "Noida", category: "OFFICE", lat: 28.6279, lng: 77.3649 },
  { id: "kp2-gnoida", name: "Knowledge Park II & III (Sharda / Galgotias)", city: "Greater Noida", category: "COLLEGE", lat: 28.4671, lng: 77.4981 },
  // Meerut
  { id: "miet-meerut", name: "MIET (Meerut Institute of Engineering & Technology)", city: "Meerut", category: "COLLEGE", lat: 28.9735, lng: 77.6416 },
  { id: "ccsu-meerut", name: "CCS University (CCSU)", city: "Meerut", category: "COLLEGE", lat: 28.9698, lng: 77.7413 },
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
