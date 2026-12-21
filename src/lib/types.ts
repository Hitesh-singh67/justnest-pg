export type UserRole = "TENANT" | "OWNER" | "ADMIN";
export type PropertyType = "PG" | "APARTMENT" | "INDEPENDENT_HOUSE";
export type PgGender = "BOYS" | "GIRLS" | "CO_LIVING" | "FAMILY" | "ALL";
export type SharingType =
  | "SINGLE"
  | "DOUBLE"
  | "TRIPLE"
  | "FOUR_PLUS"
  | "STUDIO"
  | "ONE_BHK"
  | "TWO_BHK"
  | "THREE_BHK";
export type ListingStatus = "PENDING_VERIFICATION" | "LIVE" | "REJECTED" | "SUSPENDED";
export type VisitStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type LeadSource = "VISIT_BOOKING" | "PHONE_REVEAL" | "CALLBACK_REQUEST";
export type ReportStatus = "OPEN" | "UNDER_REVIEW" | "RESOLVED" | "DISMISSED";
export type NearbyCategory = "COLLEGE" | "OFFICE" | "METRO" | "HOSPITAL" | "MARKET";

export interface FoodMenu {
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
  specialSunday?: string;
}

export interface SharingOptionDTO {
  id: string;
  sharingType: SharingType;
  monthlyRent: number;
  totalBeds: number;
  availableBeds: number;
  roomSizeSqFt?: number | null;
  acAvailable: boolean;
  attachedWashroom: boolean;
}

export interface NearbyPlaceDTO {
  id: string;
  name: string;
  category: NearbyCategory;
  distanceKm: number;
  walkMinutes: number;
}

export interface ReviewDTO {
  id: string;
  pgId: string;
  tenantId: string;
  tenantName: string;
  tenantOccupation?: string | null;
  rating: number;
  cleanliness: number;
  food: number;
  safety: number;
  valueForMoney: number;
  comment: string;
  stayDuration?: string | null;
  createdAt: string;
}

export interface PgListingDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  gender: PgGender;
  city: string;
  locality: string;
  address: string;
  pincode: string;
  latitude: number;
  longitude: number;
  nearestCollegeOrOffice: string;
  distanceToLandmarkKm: number;
  securityDeposit: number;
  noticePeriodDays: number;
  curfewTime: string;
  foodIncluded: boolean;
  foodType: string;
  foodMenu: FoodMenu;
  ac: boolean;
  wifi: boolean;
  attachedWashroom: boolean;
  laundry: boolean;
  parking: boolean;
  powerBackup: boolean;
  cctv: boolean;
  housekeeping: boolean;
  photos: string[];
  houseRules: string[];
  status: ListingStatus;
  isFieldVerified: boolean;
  verificationNotes?: string | null;
  rejectionReason?: string | null;
  verifiedAt?: string | null;
  isSampleData: boolean;
  ownerId: string;
  ownerName: string;
  // Strictly masked unless requester is authenticated
  ownerPhone: string;
  ownerPhoneRevealed: boolean;
  sharingOptions: SharingOptionDTO[];
  nearbyPlaces: NearbyPlaceDTO[];
  reviews: ReviewDTO[];
  avgRating: number;
  reviewCount: number;
  startingRent: number;
  totalAvailableBeds: number;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  city?: string | null;
  avatarUrl?: string | null;
  authProvider?: string;
  phoneVerified?: boolean;
  emailVerified?: boolean;
  role: UserRole;
  occupation?: string | null;
}

export interface VisitRequestDTO {
  id: string;
  pgId: string;
  pgTitle: string;
  pgSlug: string;
  pgCity: string;
  tenantId: string;
  tenantName: string;
  tenantPhone: string;
  sharingType?: SharingType | null;
  preferredDate: string;
  preferredSlot: string;
  message?: string | null;
  status: VisitStatus;
  ownerNote?: string | null;
  createdAt: string;
}

export interface LeadDTO {
  id: string;
  pgId: string;
  pgTitle: string;
  tenantId: string;
  tenantName: string;
  tenantPhone: string;
  source: LeadSource;
  note?: string | null;
  contacted: boolean;
  createdAt: string;
}

export interface ListingReportDTO {
  id: string;
  pgId: string;
  pgTitle: string;
  pgSlug: string;
  pgCity: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  details?: string | null;
  status: ReportStatus;
  adminResolution?: string | null;
  createdAt: string;
}

export interface SearchFilters {
  q?: string;
  city?: string;
  propertyType?: PropertyType | "";
  gender?: PgGender | "";
  sharing?: SharingType | "";
  minRent?: number;
  maxRent?: number;
  foodIncluded?: boolean;
  ac?: boolean;
  wifi?: boolean;
  attachedWashroom?: boolean;
  laundry?: boolean;
  parking?: boolean;
  curfew?: string;
  maxDistanceKm?: number;
  landmark?: string;
  verifiedOnly?: boolean;
  availableNow?: boolean;
  sort?: "relevance" | "rent_asc" | "rent_desc" | "distance_asc" | "rating_desc";
}
