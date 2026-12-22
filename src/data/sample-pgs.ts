import type {
  PgListingDTO,
  VisitRequestDTO,
  LeadDTO,
  ListingReportDTO,
  UserRole,
} from "@/lib/types";

export interface SampleUserRecord {
  id: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  passwordHash?: string;
  googleId?: string;
  avatarUrl?: string;
  authProvider?: "PHONE_OTP" | "PASSWORD" | "GOOGLE";
  role: UserRole;
  occupation?: string;
  phoneVerified?: boolean;
  emailVerified?: boolean;
  isVerified: boolean;
}

// Production clean start: no demo/sample properties or dummy accounts pre-seeded.
// Real listings submitted via Owner Dashboard appear live after Admin verification.
export const SAMPLE_USERS: SampleUserRecord[] = [];

export const SAMPLE_PG_LISTINGS: PgListingDTO[] = [];

export const SAMPLE_VISITS: VisitRequestDTO[] = [];

export const SAMPLE_LEADS: LeadDTO[] = [];

export const SAMPLE_REPORTS: ListingReportDTO[] = [];
