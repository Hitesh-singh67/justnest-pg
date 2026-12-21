import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import {
  SAMPLE_LEADS,
  SAMPLE_PG_LISTINGS,
  SAMPLE_REPORTS,
  SAMPLE_USERS,
  SAMPLE_VISITS,
  type SampleUserRecord,
} from "@/data/sample-pgs";
import {
  hashOtpCode,
  hashPassword,
  isConfiguredAdmin,
  maskPhoneNumber,
  normalizeIndianPhone,
  verifyPassword,
} from "./auth";
import { findLandmarkByName, haversineKm } from "./geo";
import type {
  FoodMenu,
  LeadDTO,
  ListingReportDTO,
  ListingStatus,
  PgListingDTO,
  PropertyType,
  ReportStatus,
  ReviewDTO,
  SearchFilters,
  SessionUser,
  SharingOptionDTO,
  SharingType,
  UserRole,
  VisitRequestDTO,
  VisitStatus,
} from "./types";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  fallbackStore?: FallbackStore;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

interface FallbackStore {
  users: SampleUserRecord[];
  otps: Array<{ phone: string; channel?: "PHONE" | "EMAIL"; code: string; expiresAt: number }>;
  listings: PgListingDTO[];
  shortlists: Array<{ userId: string; pgId: string }>;
  visits: VisitRequestDTO[];
  leads: LeadDTO[];
  reports: ListingReportDTO[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "justnest-db.json");

function createInitialStore(): FallbackStore {
  return {
    users: structuredClone(SAMPLE_USERS),
    otps: [],
    listings: structuredClone(SAMPLE_PG_LISTINGS),
    shortlists: [
      { userId: "user_tenant_1", pgId: "pg_mrt_1" },
      { userId: "user_tenant_1", pgId: "pg_ggn_1" },
    ],
    visits: structuredClone(SAMPLE_VISITS),
    leads: structuredClone(SAMPLE_LEADS),
    reports: structuredClone(SAMPLE_REPORTS),
  };
}

function persistFallbackStore(store: FallbackStore): void {
  try {
    const dir = path.dirname(LOCAL_DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(store, null, 2), "utf8");
  } catch (err) {
    console.error("[JustNest DB] Failed to persist local DB:", err);
  }
}

function getFallbackStore(): FallbackStore {
  if (!globalForPrisma.fallbackStore) {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      try {
        const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
        const parsed = JSON.parse(raw) as FallbackStore;
        // Merge any newly added sample properties that aren't in the saved file yet
        parsed.listings = (parsed.listings || []).map((l) => ({
          ...l,
          propertyType: l.propertyType || "PG",
        }));
        const existingIds = new Set(parsed.listings.map((l) => l.id));
        for (const samplePg of SAMPLE_PG_LISTINGS) {
          if (!existingIds.has(samplePg.id)) {
            parsed.listings.push(structuredClone(samplePg));
          }
        }
        globalForPrisma.fallbackStore = parsed;
      } catch {
        globalForPrisma.fallbackStore = createInitialStore();
        persistFallbackStore(globalForPrisma.fallbackStore);
      }
    } else {
      globalForPrisma.fallbackStore = createInitialStore();
      persistFallbackStore(globalForPrisma.fallbackStore);
    }
  }
  return globalForPrisma.fallbackStore;
}

export async function isPostgresConnected(): Promise<boolean> {
  if (!process.env.DATABASE_URL) {
    if (process.env.REQUIRE_POSTGRES === "true") {
      throw new Error("REQUIRE_POSTGRES=true but DATABASE_URL is not configured.");
    }
    return false;
  }
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (err) {
    if (process.env.REQUIRE_POSTGRES === "true") {
      throw err instanceof Error ? err : new Error("PostgreSQL connection failed.");
    }
    return false;
  }
}

function mapPrismaPgToDTO(
  row: any,
  viewer: SessionUser | null
): PgListingDTO {
  const sharingOptions: SharingOptionDTO[] = (row.sharingOptions || []).map((s: any) => ({
    id: s.id,
    sharingType: s.sharingType,
    monthlyRent: s.monthlyRent,
    totalBeds: s.totalBeds,
    availableBeds: s.availableBeds,
    roomSizeSqFt: s.roomSizeSqFt,
    acAvailable: s.acAvailable,
    attachedWashroom: s.attachedWashroom,
  }));

  const reviews: ReviewDTO[] = (row.reviews || []).map((r: any) => ({
    id: r.id,
    pgId: r.pgId,
    tenantId: r.tenantId,
    tenantName: r.tenant?.name || "Verified Tenant",
    tenantOccupation: r.tenant?.occupation || null,
    rating: r.rating,
    cleanliness: r.cleanliness,
    food: r.food,
    safety: r.safety,
    valueForMoney: r.valueForMoney,
    comment: r.comment,
    stayDuration: r.stayDuration,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
  }));

  const avgRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
      : 4.6;

  const startingRent =
    sharingOptions.length > 0
      ? Math.min(...sharingOptions.map((s) => s.monthlyRent))
      : 0;

  const totalAvailableBeds = sharingOptions.reduce((sum, s) => sum + s.availableBeds, 0);
  const rawPhone = row.owner?.phone || "+919800000000";
  const canSeePhone = Boolean(viewer);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    propertyType: (row.propertyType || "PG") as PropertyType,
    gender: row.gender,
    city: row.city,
    locality: row.locality,
    address: row.address,
    pincode: row.pincode,
    latitude: row.latitude,
    longitude: row.longitude,
    nearestCollegeOrOffice: row.nearestCollegeOrOffice,
    distanceToLandmarkKm: row.distanceToLandmarkKm,
    securityDeposit: row.securityDeposit,
    noticePeriodDays: row.noticePeriodDays,
    curfewTime: row.curfewTime,
    foodIncluded: row.foodIncluded,
    foodType: row.foodType,
    foodMenu: (row.foodMenu || {}) as FoodMenu,
    ac: row.ac,
    wifi: row.wifi,
    attachedWashroom: row.attachedWashroom,
    laundry: row.laundry,
    parking: row.parking,
    powerBackup: row.powerBackup,
    cctv: row.cctv,
    housekeeping: row.housekeeping,
    photos: row.photos || [],
    houseRules: row.houseRules || [],
    status: row.status,
    isFieldVerified: row.isFieldVerified,
    verificationNotes: row.verificationNotes,
    rejectionReason: row.rejectionReason,
    verifiedAt: row.verifiedAt ? new Date(row.verifiedAt).toISOString() : null,
    isSampleData: Boolean(row.isSampleData),
    ownerId: row.ownerId,
    ownerName: row.owner?.name || "PG Owner",
    ownerPhone: canSeePhone ? rawPhone : maskPhoneNumber(rawPhone),
    ownerPhoneRevealed: canSeePhone,
    sharingOptions,
    nearbyPlaces: (row.nearbyPlaces || []).map((n: any) => ({
      id: n.id,
      name: n.name,
      category: n.category,
      distanceKm: n.distanceKm,
      walkMinutes: n.walkMinutes,
    })),
    reviews,
    avgRating,
    reviewCount: reviews.length,
    startingRent,
    totalAvailableBeds,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString(),
  };
}

function sanitizePhoneForViewer(pg: PgListingDTO, viewer: SessionUser | null): PgListingDTO {
  const canSee = Boolean(viewer);
  return {
    ...pg,
    ownerPhone: canSee ? pg.ownerPhone : maskPhoneNumber(pg.ownerPhone),
    ownerPhoneRevealed: canSee,
  };
}

function applySearchFilters(listings: PgListingDTO[], filters: SearchFilters): PgListingDTO[] {
  const landmarkPoint = findLandmarkByName(filters.landmark || filters.q);

  let results = listings
    .filter((pg) => pg.status === "LIVE")
    .map((pg) => {
      // If user selected/searched a specific landmark, compute live Haversine distance to it
      if (landmarkPoint && pg.city.toLowerCase() === landmarkPoint.city.toLowerCase()) {
        const dynamicDist = haversineKm(pg.latitude, pg.longitude, landmarkPoint.lat, landmarkPoint.lng);
        return { ...pg, distanceToLandmarkKm: dynamicDist };
      }
      return pg;
    });

  if (filters.city && filters.city !== "All") {
    const cityLower = filters.city.trim().toLowerCase();
    results = results.filter((pg) => pg.city.toLowerCase() === cityLower);
  }

  if (filters.propertyType) {
    results = results.filter((pg) => (pg.propertyType || "PG") === filters.propertyType);
  }

  if (filters.q && filters.q.trim()) {
    const q = filters.q.trim().toLowerCase();
    results = results.filter((pg) => {
      const hay = [
        pg.title,
        pg.city,
        pg.locality,
        pg.address,
        pg.nearestCollegeOrOffice,
        ...pg.nearbyPlaces.map((n) => n.name),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  if (filters.gender) {
    results = results.filter((pg) => pg.gender === filters.gender);
  }

  if (filters.sharing) {
    results = results.filter((pg) =>
      pg.sharingOptions.some((s) => s.sharingType === filters.sharing && (!filters.availableNow || s.availableBeds > 0))
    );
  }

  if (typeof filters.minRent === "number" && !Number.isNaN(filters.minRent)) {
    results = results.filter((pg) =>
      pg.sharingOptions.some((s) => s.monthlyRent >= filters.minRent!)
    );
  }

  if (typeof filters.maxRent === "number" && !Number.isNaN(filters.maxRent)) {
    results = results.filter((pg) =>
      pg.sharingOptions.some(
        (s) =>
          s.monthlyRent <= filters.maxRent! &&
          (!filters.sharing || s.sharingType === filters.sharing)
      )
    );
  }

  if (filters.foodIncluded) results = results.filter((pg) => pg.foodIncluded);
  if (filters.ac) results = results.filter((pg) => pg.ac);
  if (filters.wifi) results = results.filter((pg) => pg.wifi);
  if (filters.attachedWashroom) results = results.filter((pg) => pg.attachedWashroom);
  if (filters.laundry) results = results.filter((pg) => pg.laundry);
  if (filters.parking) results = results.filter((pg) => pg.parking);

  if (filters.curfew && filters.curfew !== "Any") {
    if (filters.curfew === "No Curfew") {
      results = results.filter((pg) => pg.curfewTime.toLowerCase().includes("no curfew"));
    } else {
      results = results.filter((pg) => pg.curfewTime === filters.curfew || pg.curfewTime.toLowerCase().includes("no curfew"));
    }
  }

  if (typeof filters.maxDistanceKm === "number" && !Number.isNaN(filters.maxDistanceKm)) {
    results = results.filter((pg) => pg.distanceToLandmarkKm <= filters.maxDistanceKm!);
  }

  if (filters.verifiedOnly) {
    results = results.filter((pg) => pg.isFieldVerified);
  }

  if (filters.availableNow) {
    results = results.filter((pg) => pg.totalAvailableBeds > 0);
  }

  switch (filters.sort) {
    case "rent_asc":
      results.sort((a, b) => a.startingRent - b.startingRent);
      break;
    case "rent_desc":
      results.sort((a, b) => b.startingRent - a.startingRent);
      break;
    case "distance_asc":
      results.sort((a, b) => a.distanceToLandmarkKm - b.distanceToLandmarkKm);
      break;
    case "rating_desc":
      results.sort((a, b) => b.avgRating - a.avgRating);
      break;
    default:
      // Relevance: field-verified first, then available beds, then rating
      results.sort((a, b) => {
        if (a.isFieldVerified !== b.isFieldVerified) return a.isFieldVerified ? -1 : 1;
        return b.avgRating - a.avgRating;
      });
  }

  return results;
}

export async function listPublicPgs(
  filters: SearchFilters,
  viewer: SessionUser | null
): Promise<{ pgs: PgListingDTO[]; dataSource: "postgresql" | "sample_fallback" }> {
  if (await isPostgresConnected()) {
    const rows = await prisma.pgListing.findMany({
      where: { status: "LIVE" },
      include: {
        owner: { select: { id: true, name: true, phone: true } },
        sharingOptions: true,
        nearbyPlaces: true,
        reviews: {
          include: { tenant: { select: { name: true, occupation: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    const dtos = rows.map((r) => mapPrismaPgToDTO(r, viewer));
    return { pgs: applySearchFilters(dtos, filters), dataSource: "postgresql" };
  }

  const store = getFallbackStore();
  const sanitized = store.listings.map((pg) => sanitizePhoneForViewer(pg, viewer));
  return { pgs: applySearchFilters(sanitized, filters), dataSource: "sample_fallback" };
}

export async function getPgBySlugOrId(
  slugOrId: string,
  viewer: SessionUser | null
): Promise<PgListingDTO | null> {
  if (await isPostgresConnected()) {
    const row = await prisma.pgListing.findFirst({
      where: { OR: [{ slug: slugOrId }, { id: slugOrId }] },
      include: {
        owner: { select: { id: true, name: true, phone: true } },
        sharingOptions: true,
        nearbyPlaces: true,
        reviews: {
          include: { tenant: { select: { name: true, occupation: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!row) return null;
    // Non-LIVE listings are visible only to their owner or an admin
    if (
      row.status !== "LIVE" &&
      viewer?.role !== "ADMIN" &&
      viewer?.id !== row.ownerId
    ) {
      return null;
    }
    return mapPrismaPgToDTO(row, viewer);
  }

  const store = getFallbackStore();
  const found = store.listings.find((p) => p.slug === slugOrId || p.id === slugOrId);
  if (!found) return null;
  if (
    found.status !== "LIVE" &&
    viewer?.role !== "ADMIN" &&
    viewer?.id !== found.ownerId
  ) {
    return null;
  }
  return sanitizePhoneForViewer(found, viewer);
}

export async function getPgsByIds(
  ids: string[],
  viewer: SessionUser | null
): Promise<PgListingDTO[]> {
  if (ids.length === 0) return [];
  if (await isPostgresConnected()) {
    const rows = await prisma.pgListing.findMany({
      where: { id: { in: ids.slice(0, 3) }, status: "LIVE" },
      include: {
        owner: { select: { id: true, name: true, phone: true } },
        sharingOptions: true,
        nearbyPlaces: true,
        reviews: { include: { tenant: { select: { name: true, occupation: true } } } },
      },
    });
    return rows.map((r) => mapPrismaPgToDTO(r, viewer));
  }

  const store = getFallbackStore();
  return store.listings
    .filter((p) => ids.includes(p.id) && p.status === "LIVE")
    .slice(0, 3)
    .map((p) => sanitizePhoneForViewer(p, viewer));
}

// ==================== OTP AUTH ====================

export async function isExistingUserByPhone(rawPhone: string): Promise<boolean> {
  const phone = normalizeIndianPhone(rawPhone);
  if (await isPostgresConnected()) {
    const existing = await prisma.user.findUnique({ where: { phone }, select: { id: true } });
    return Boolean(existing);
  }
  const store = getFallbackStore();
  return store.users.some((u) => u.phone === phone);
}

export async function createOtpForPhone(rawPhone: string): Promise<{ phone: string; code: string; isExistingUser: boolean }> {
  const phone = normalizeIndianPhone(rawPhone);
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const codeHash = hashOtpCode(phone, code);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  const isExistingUser = await isExistingUserByPhone(phone);

  if (await isPostgresConnected()) {
    await prisma.otpCode.deleteMany({ where: { phone, verified: false } });
    await prisma.otpCode.create({
      data: { phone, code: codeHash, expiresAt },
    });
    return { phone, code, isExistingUser };
  }

  const store = getFallbackStore();
  store.otps = store.otps.filter((o) => o.phone !== phone);
  store.otps.push({ phone, code: codeHash, expiresAt: expiresAt.getTime() });
  persistFallbackStore(store);
  return { phone, code, isExistingUser };
}

export async function verifyOtpAndGetUser(params: {
  phone: string;
  code: string;
  name?: string;
  email?: string;
  city?: string;
  role?: UserRole;
  occupation?: string;
}): Promise<{ ok: boolean; error?: string; isNewUser?: boolean; user?: SessionUser }> {
  const phone = normalizeIndianPhone(params.phone);
  const codeHash = hashOtpCode(phone, params.code);
  const cleanEmail = params.email?.trim().toLowerCase() || undefined;
  const cleanCity = params.city?.trim() || undefined;
  const cleanName = params.name?.trim() || undefined;
  // New self-signups can only register as TENANT or OWNER unless listed in ADMIN_PHONES/ADMIN_EMAILS
  const signupRole: UserRole = isConfiguredAdmin(phone, cleanEmail)
    ? "ADMIN"
    : params.role === "OWNER"
    ? "OWNER"
    : "TENANT";

  if (await isPostgresConnected()) {
    const latestOtp = await prisma.otpCode.findFirst({
      where: { phone, verified: false },
      orderBy: { createdAt: "desc" },
    });
    if (!latestOtp || latestOtp.code !== codeHash || latestOtp.expiresAt < new Date()) {
      return { ok: false, error: "Invalid or expired OTP. Please request a new code." };
    }
    let user = await prisma.user.findUnique({ where: { phone } });
    let isNewUser = false;
    if (!user) {
      if (!cleanName || cleanName.length < 2) {
        return { ok: false, error: "First-time signup: please enter your full name." };
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, error: "First-time signup: please enter a valid Gmail / email address." };
      }
      if (!cleanCity) {
        return { ok: false, error: "First-time signup: please select your Delhi NCR city." };
      }
      const existingEmail = await prisma.user.findUnique({ where: { email: cleanEmail }, select: { id: true } });
      if (existingEmail) {
        return {
          ok: false,
          error: "This Gmail/email is already registered with another mobile number.",
        };
      }
      await prisma.otpCode.update({ where: { id: latestOtp.id }, data: { verified: true } });
      isNewUser = true;
      user = await prisma.user.create({
        data: {
          phone,
          name: cleanName,
          email: cleanEmail,
          city: cleanCity,
          authProvider: "PHONE_OTP",
          role: signupRole,
          occupation: params.occupation?.trim() || null,
          isVerified: true,
        },
      });
    } else {
      await prisma.otpCode.update({ where: { id: latestOtp.id }, data: { verified: true } });
      if (cleanName || cleanEmail || cleanCity) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            name: user.name.startsWith("User ") && cleanName ? cleanName : user.name,
            email: user.email || cleanEmail || null,
            city: user.city || cleanCity || null,
            occupation: user.occupation || params.occupation?.trim() || null,
          },
        });
      }
    }

    return {
      ok: true,
      isNewUser,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone || "",
        email: user.email,
        city: user.city,
        avatarUrl: user.avatarUrl,
        authProvider: user.authProvider,
        role: user.role,
        occupation: user.occupation,
      },
    };
  }

  const store = getFallbackStore();
  const matchIdx = [...store.otps]
    .reverse()
    .findIndex((o) => o.phone === phone && o.code === codeHash && o.expiresAt > Date.now());
  if (matchIdx < 0) {
    return { ok: false, error: "Invalid or expired OTP. Please request a new code." };
  }

  let user = store.users.find((u) => u.phone === phone);
  let isNewUser = false;
  if (!user) {
    if (!cleanName || cleanName.length < 2) {
      return { ok: false, error: "First-time signup: please enter your full name." };
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: "First-time signup: please enter a valid Gmail / email address." };
    }
    if (!cleanCity) {
      return { ok: false, error: "First-time signup: please select your Delhi NCR city." };
    }
    const existingEmail = store.users.find((u) => u.email?.toLowerCase() === cleanEmail);
    if (existingEmail) {
      return {
        ok: false,
        error: "This Gmail/email is already registered with another mobile number.",
      };
    }
    isNewUser = true;
    user = {
      id: `user_${Date.now()}`,
      name: cleanName,
      phone,
      email: cleanEmail,
      city: cleanCity,
      authProvider: "PHONE_OTP",
      role: signupRole,
      occupation: params.occupation?.trim() || undefined,
      isVerified: true,
    };
    store.users.push(user);
  } else {
    if (cleanName && user.name.startsWith("User ")) user.name = cleanName;
    if (!user.email && cleanEmail) user.email = cleanEmail;
    if (!user.city && cleanCity) user.city = cleanCity;
    if (!user.occupation && params.occupation?.trim()) user.occupation = params.occupation.trim();
  }

  // Consume OTP after validation succeeds
  const realIdx = store.otps.length - 1 - matchIdx;
  store.otps.splice(realIdx, 1);

  persistFallbackStore(store);
  return {
    ok: true,
    isNewUser,
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      city: user.city,
      avatarUrl: user.avatarUrl,
      authProvider: user.authProvider,
      role: user.role,
      occupation: user.occupation,
    },
  };
}

// ==================== PASSWORD & GOOGLE AUTH ====================

export async function checkSignupAvailability(
  rawPhone: string,
  rawEmail: string
): Promise<{ available: boolean; error?: string }> {
  const cleanPhone = normalizeIndianPhone(rawPhone);
  const cleanEmail = rawEmail.trim().toLowerCase();

  if (await isPostgresConnected()) {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ phone: cleanPhone }, { email: cleanEmail }] },
      select: { phone: true, email: true },
    });
    if (existing) {
      return {
        available: false,
        error:
          existing.phone === cleanPhone
            ? "This mobile number is already registered. Please log in."
            : "This Gmail/email is already registered. Please log in.",
      };
    }
    return { available: true };
  }

  const store = getFallbackStore();
  const existing = store.users.find(
    (u) => u.phone === cleanPhone || u.email?.toLowerCase() === cleanEmail
  );
  if (existing) {
    return {
      available: false,
      error:
        existing.phone === cleanPhone
          ? "This mobile number is already registered. Please log in."
          : "This Gmail/email is already registered. Please log in.",
    };
  }
  return { available: true };
}

export async function createDualSignupOtps(
  rawPhone: string,
  rawEmail: string,
  includePhone = true
): Promise<{ phone: string; email: string; phoneOtp: string; emailOtp: string }> {
  const phone = normalizeIndianPhone(rawPhone);
  const email = rawEmail.trim().toLowerCase();
  const emailKey = `email:${email}`;
  const phoneOtp = includePhone ? String(Math.floor(100000 + Math.random() * 900000)) : "";
  const emailOtp = String(Math.floor(100000 + Math.random() * 900000));
  const phoneHash = includePhone ? hashOtpCode(phone, phoneOtp) : "";
  const emailHash = hashOtpCode(email, emailOtp);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  if (await isPostgresConnected()) {
    await prisma.otpCode.deleteMany({
      where: {
        OR: [
          ...(includePhone ? [{ phone, channel: "PHONE", verified: false }] : []),
          { phone: emailKey, channel: "EMAIL", verified: false },
        ],
      },
    });
    const rows = [
      ...(includePhone ? [{ phone, channel: "PHONE", code: phoneHash, expiresAt }] : []),
      { phone: emailKey, channel: "EMAIL", code: emailHash, expiresAt },
    ];
    await prisma.otpCode.createMany({ data: rows });
    return { phone, email, phoneOtp, emailOtp };
  }

  const store = getFallbackStore();
  store.otps = store.otps.filter(
    (o) =>
      !(includePhone && o.phone === phone && (o.channel || "PHONE") === "PHONE") &&
      !(o.phone === emailKey && o.channel === "EMAIL")
  );
  if (includePhone) {
    store.otps.push({ phone, channel: "PHONE", code: phoneHash, expiresAt: expiresAt.getTime() });
  }
  store.otps.push({ phone: emailKey, channel: "EMAIL", code: emailHash, expiresAt: expiresAt.getTime() });
  persistFallbackStore(store);
  return { phone, email, phoneOtp, emailOtp };
}

export async function signupWithPassword(params: {
  name: string;
  phone: string;
  email: string;
  city: string;
  password: string;
  phoneOtp?: string;
  emailOtp: string;
  requirePhoneOtp?: boolean;
  role?: UserRole;
  occupation?: string;
}): Promise<{ ok: boolean; error?: string; user?: SessionUser }> {
  const cleanName = params.name.trim();
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanPhone = normalizeIndianPhone(params.phone);
  const cleanCity = params.city.trim();
  const emailKey = `email:${cleanEmail}`;
  const requirePhoneOtp = params.requirePhoneOtp ?? true;
  const phoneHash = requirePhoneOtp ? hashOtpCode(cleanPhone, (params.phoneOtp || "").trim()) : "";
  const emailHash = hashOtpCode(cleanEmail, params.emailOtp.trim());

  const signupRole: UserRole = isConfiguredAdmin(cleanPhone, cleanEmail)
    ? "ADMIN"
    : params.role === "OWNER"
    ? "OWNER"
    : "TENANT";
  const passwordHash = hashPassword(params.password);

  if (await isPostgresConnected()) {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ phone: cleanPhone }, { email: cleanEmail }] },
    });
    if (existing) {
      return { ok: false, error: "An account with this phone or email already exists. Please log in." };
    }

    const [latestPhoneOtp, latestEmailOtp] = await Promise.all([
      requirePhoneOtp
        ? prisma.otpCode.findFirst({
            where: { phone: cleanPhone, channel: "PHONE", verified: false },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve(null),
      prisma.otpCode.findFirst({
        where: { phone: emailKey, channel: "EMAIL", verified: false },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    if (requirePhoneOtp && (!latestPhoneOtp || latestPhoneOtp.code !== phoneHash || latestPhoneOtp.expiresAt < new Date())) {
      return { ok: false, error: "Invalid or expired Mobile Phone OTP." };
    }
    if (!latestEmailOtp || latestEmailOtp.code !== emailHash || latestEmailOtp.expiresAt < new Date()) {
      return { ok: false, error: "Invalid or expired Email OTP." };
    }

    const otpIdsToVerify = [latestEmailOtp.id, ...(latestPhoneOtp ? [latestPhoneOtp.id] : [])];
    await prisma.otpCode.updateMany({
      where: { id: { in: otpIdsToVerify } },
      data: { verified: true },
    });

    const user = await prisma.user.create({
      data: {
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        city: cleanCity,
        passwordHash,
        authProvider: "PASSWORD",
        role: signupRole,
        occupation: params.occupation?.trim() || null,
        phoneVerified: requirePhoneOtp,
        emailVerified: true,
        isVerified: true,
      },
    });

    return {
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone || "",
        email: user.email,
        city: user.city,
        authProvider: user.authProvider,
        phoneVerified: user.phoneVerified,
        emailVerified: user.emailVerified,
        role: user.role,
        occupation: user.occupation,
      },
    };
  }

  const store = getFallbackStore();
  const duplicate = store.users.find(
    (u) => u.phone === cleanPhone || u.email?.toLowerCase() === cleanEmail
  );
  if (duplicate) {
    return { ok: false, error: "An account with this phone or email already exists. Please log in." };
  }

  if (requirePhoneOtp) {
    const phoneIdx = [...store.otps]
      .reverse()
      .findIndex(
        (o) => o.phone === cleanPhone && (o.channel || "PHONE") === "PHONE" && o.code === phoneHash && o.expiresAt > Date.now()
      );
    if (phoneIdx < 0) {
      return { ok: false, error: "Invalid or expired Mobile Phone OTP." };
    }
  }

  const emailIdx = [...store.otps]
    .reverse()
    .findIndex(
      (o) => o.phone === emailKey && o.channel === "EMAIL" && o.code === emailHash && o.expiresAt > Date.now()
    );
  if (emailIdx < 0) {
    return { ok: false, error: "Invalid or expired Email OTP." };
  }

  store.otps = store.otps.filter(
    (o) =>
      !(requirePhoneOtp && o.phone === cleanPhone && (o.channel || "PHONE") === "PHONE") &&
      !(o.phone === emailKey && o.channel === "EMAIL")
  );

  const newUser: SampleUserRecord = {
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    phone: cleanPhone,
    email: cleanEmail,
    city: cleanCity,
    passwordHash,
    authProvider: "PASSWORD",
    role: signupRole,
    occupation: params.occupation?.trim() || undefined,
    phoneVerified: requirePhoneOtp,
    emailVerified: true,
    isVerified: true,
  };
  store.users.push(newUser);
  persistFallbackStore(store);

  return {
    ok: true,
    user: {
      id: newUser.id,
      name: newUser.name,
      phone: newUser.phone,
      email: newUser.email,
      city: newUser.city,
      authProvider: newUser.authProvider,
      phoneVerified: requirePhoneOtp,
      emailVerified: true,
      role: newUser.role,
      occupation: newUser.occupation,
    },
  };
}

export async function loginWithPassword(params: {
  identifier: string; // email or 10-digit Indian phone
  password: string;
}): Promise<{ ok: boolean; error?: string; user?: SessionUser }> {
  const raw = params.identifier.trim();
  const isEmail = raw.includes("@");
  const cleanEmail = isEmail ? raw.toLowerCase() : undefined;
  const cleanPhone = !isEmail ? normalizeIndianPhone(raw) : undefined;

  if (await isPostgresConnected()) {
    const user = await prisma.user.findFirst({
      where: isEmail ? { email: cleanEmail } : { phone: cleanPhone },
    });
    if (!user || !user.passwordHash || !verifyPassword(params.password, user.passwordHash)) {
      return { ok: false, error: "Invalid mobile/email or password." };
    }
    return {
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone || "",
        email: user.email,
        city: user.city,
        avatarUrl: user.avatarUrl,
        authProvider: user.authProvider,
        role: user.role,
        occupation: user.occupation,
      },
    };
  }

  const store = getFallbackStore();
  const user = store.users.find((u) =>
    isEmail ? u.email?.toLowerCase() === cleanEmail : u.phone === cleanPhone
  );
  if (!user || !user.passwordHash || !verifyPassword(params.password, user.passwordHash)) {
    return { ok: false, error: "Invalid mobile/email or password." };
  }

  return {
    ok: true,
    user: {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      city: user.city,
      avatarUrl: user.avatarUrl,
      authProvider: user.authProvider,
      role: user.role,
      occupation: user.occupation,
    },
  };
}

export async function upsertGoogleUser(params: {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role?: UserRole;
}): Promise<SessionUser> {
  const cleanEmail = params.email.trim().toLowerCase();
  const signupRole: UserRole = isConfiguredAdmin(null, cleanEmail)
    ? "ADMIN"
    : params.role === "OWNER"
    ? "OWNER"
    : "TENANT";

  if (await isPostgresConnected()) {
    let user = await prisma.user.findFirst({
      where: { OR: [{ googleId: params.googleId }, { email: cleanEmail }] },
    });
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: params.name.trim(),
          email: cleanEmail,
          googleId: params.googleId,
          avatarUrl: params.avatarUrl || null,
          authProvider: "GOOGLE",
          role: signupRole,
          isVerified: true,
        },
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId || params.googleId,
          avatarUrl: params.avatarUrl || user.avatarUrl,
        },
      });
    }

    return {
      id: user.id,
      name: user.name,
      phone: user.phone || "",
      email: user.email,
      avatarUrl: user.avatarUrl,
      authProvider: user.authProvider,
      role: user.role,
      occupation: user.occupation,
    };
  }

  const store = getFallbackStore();
  let user = store.users.find(
    (u) => u.googleId === params.googleId || u.email?.toLowerCase() === cleanEmail
  );
  if (!user) {
    user = {
      id: `user_g_${Date.now()}`,
      name: params.name.trim(),
      phone: "",
      email: cleanEmail,
      googleId: params.googleId,
      avatarUrl: params.avatarUrl,
      authProvider: "GOOGLE",
      role: signupRole,
      isVerified: true,
    };
    store.users.push(user);
  } else {
    user.googleId = user.googleId || params.googleId;
    if (params.avatarUrl) user.avatarUrl = params.avatarUrl;
  }
  persistFallbackStore(store);

  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    avatarUrl: user.avatarUrl,
    authProvider: user.authProvider,
    role: user.role,
    occupation: user.occupation,
  };
}

// ==================== SHORTLIST ====================

export async function getUserShortlistIds(userId: string): Promise<string[]> {
  if (await isPostgresConnected()) {
    const rows = await prisma.shortlist.findMany({
      where: { userId },
      select: { pgId: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => r.pgId);
  }
  const store = getFallbackStore();
  return store.shortlists.filter((s) => s.userId === userId).map((s) => s.pgId);
}

export async function toggleUserShortlist(
  userId: string,
  pgId: string
): Promise<{ shortlisted: boolean; ids: string[] }> {
  if (await isPostgresConnected()) {
    const existing = await prisma.shortlist.findUnique({
      where: { userId_pgId: { userId, pgId } },
    });
    if (existing) {
      await prisma.shortlist.delete({ where: { id: existing.id } });
    } else {
      await prisma.shortlist.create({ data: { userId, pgId } });
    }
    const ids = await getUserShortlistIds(userId);
    return { shortlisted: !existing, ids };
  }

  const store = getFallbackStore();
  const idx = store.shortlists.findIndex((s) => s.userId === userId && s.pgId === pgId);
  if (idx >= 0) {
    store.shortlists.splice(idx, 1);
    persistFallbackStore(store);
    return { shortlisted: false, ids: await getUserShortlistIds(userId) };
  } else {
    store.shortlists.push({ userId, pgId });
    persistFallbackStore(store);
    return { shortlisted: true, ids: await getUserShortlistIds(userId) };
  }
}

export async function getTenantVisits(tenantId: string): Promise<VisitRequestDTO[]> {
  if (await isPostgresConnected()) {
    const rows = await prisma.visitRequest.findMany({
      where: { tenantId },
      include: { pg: true, tenant: true },
      orderBy: { createdAt: "desc" },
    });
    return rows.map((v) => ({
      id: v.id,
      pgId: v.pgId,
      pgTitle: v.pg.title,
      pgSlug: v.pg.slug,
      pgCity: v.pg.city,
      tenantId: v.tenantId,
      tenantName: v.tenant.name,
      tenantPhone: v.tenant.phone || v.tenant.email || "",
      sharingType: v.sharingType,
      preferredDate: v.preferredDate.toISOString(),
      preferredSlot: v.preferredSlot,
      message: v.message,
      status: v.status,
      ownerNote: v.ownerNote,
      createdAt: v.createdAt.toISOString(),
    }));
  }

  const store = getFallbackStore();
  return store.visits.filter((v) => v.tenantId === tenantId);
}

// ==================== VISITS, LEADS, REVIEWS, REPORTS ====================

export async function createVisitAndLead(params: {
  pgId: string;
  tenant: SessionUser;
  sharingType?: SharingType;
  preferredDate: string;
  preferredSlot: string;
  message?: string;
}): Promise<VisitRequestDTO> {
  if (await isPostgresConnected()) {
    const pg = await prisma.pgListing.findUnique({ where: { id: params.pgId } });
    if (!pg) throw new Error("PG listing not found");

    const visit = await prisma.visitRequest.create({
      data: {
        pgId: params.pgId,
        tenantId: params.tenant.id,
        sharingType: params.sharingType,
        preferredDate: new Date(params.preferredDate),
        preferredSlot: params.preferredSlot,
        message: params.message,
      },
      include: { pg: true, tenant: true },
    });

    await prisma.lead.create({
      data: {
        pgId: params.pgId,
        tenantId: params.tenant.id,
        ownerId: pg.ownerId,
        source: "VISIT_BOOKING",
        note: params.message || `Booked visit for ${params.preferredSlot}`,
      },
    });

    return {
      id: visit.id,
      pgId: visit.pgId,
      pgTitle: visit.pg.title,
      pgSlug: visit.pg.slug,
      pgCity: visit.pg.city,
      tenantId: visit.tenantId,
      tenantName: visit.tenant.name,
      tenantPhone: visit.tenant.phone || visit.tenant.email || "",
      sharingType: visit.sharingType,
      preferredDate: visit.preferredDate.toISOString(),
      preferredSlot: visit.preferredSlot,
      message: visit.message,
      status: visit.status,
      ownerNote: visit.ownerNote,
      createdAt: visit.createdAt.toISOString(),
    };
  }

  const store = getFallbackStore();
  const pg = store.listings.find((p) => p.id === params.pgId);
  if (!pg) throw new Error("PG listing not found");

  const visit: VisitRequestDTO = {
    id: `visit_${Date.now()}`,
    pgId: pg.id,
    pgTitle: pg.title,
    pgSlug: pg.slug,
    pgCity: pg.city,
    tenantId: params.tenant.id,
    tenantName: params.tenant.name,
    tenantPhone: params.tenant.phone,
    sharingType: params.sharingType,
    preferredDate: params.preferredDate,
    preferredSlot: params.preferredSlot,
    message: params.message,
    status: "PENDING",
    createdAt: new Date().toISOString(),
  };
  store.visits.unshift(visit);
  store.leads.unshift({
    id: `lead_${Date.now()}`,
    pgId: pg.id,
    pgTitle: pg.title,
    tenantId: params.tenant.id,
    tenantName: params.tenant.name,
    tenantPhone: params.tenant.phone,
    source: "VISIT_BOOKING",
    note: params.message || `Visit requested for ${params.preferredSlot}`,
    contacted: false,
    createdAt: new Date().toISOString(),
  });
  persistFallbackStore(store);
  return visit;
}

export async function recordPhoneRevealLead(pgId: string, tenant: SessionUser): Promise<string | null> {
  if (await isPostgresConnected()) {
    const pg = await prisma.pgListing.findUnique({
      where: { id: pgId },
      include: { owner: true },
    });
    if (!pg) return null;
    await prisma.lead.create({
      data: {
        pgId: pg.id,
        tenantId: tenant.id,
        ownerId: pg.ownerId,
        source: "PHONE_REVEAL",
        note: "Logged-in tenant revealed owner phone number",
      },
    });
    return pg.owner.phone;
  }

  const store = getFallbackStore();
  const pg = store.listings.find((p) => p.id === pgId);
  if (!pg) return null;
  store.leads.unshift({
    id: `lead_${Date.now()}`,
    pgId: pg.id,
    pgTitle: pg.title,
    tenantId: tenant.id,
    tenantName: tenant.name,
    tenantPhone: tenant.phone,
    source: "PHONE_REVEAL",
    note: "Logged-in tenant revealed owner phone number",
    contacted: false,
    createdAt: new Date().toISOString(),
  });
  return pg.ownerPhone;
}

export async function addReviewToPg(params: {
  pgId: string;
  tenant: SessionUser;
  rating: number;
  cleanliness: number;
  food: number;
  safety: number;
  valueForMoney: number;
  comment: string;
  stayDuration?: string;
}): Promise<ReviewDTO> {
  if (await isPostgresConnected()) {
    const rev = await prisma.review.create({
      data: {
        pgId: params.pgId,
        tenantId: params.tenant.id,
        rating: params.rating,
        cleanliness: params.cleanliness,
        food: params.food,
        safety: params.safety,
        valueForMoney: params.valueForMoney,
        comment: params.comment,
        stayDuration: params.stayDuration,
      },
      include: { tenant: { select: { name: true, occupation: true } } },
    });
    return {
      id: rev.id,
      pgId: rev.pgId,
      tenantId: rev.tenantId,
      tenantName: rev.tenant.name,
      tenantOccupation: rev.tenant.occupation,
      rating: rev.rating,
      cleanliness: rev.cleanliness,
      food: rev.food,
      safety: rev.safety,
      valueForMoney: rev.valueForMoney,
      comment: rev.comment,
      stayDuration: rev.stayDuration,
      createdAt: rev.createdAt.toISOString(),
    };
  }

  const store = getFallbackStore();
  const pg = store.listings.find((p) => p.id === params.pgId);
  if (!pg) throw new Error("PG not found");

  const rev: ReviewDTO = {
    id: `rev_${Date.now()}`,
    pgId: params.pgId,
    tenantId: params.tenant.id,
    tenantName: params.tenant.name,
    tenantOccupation: params.tenant.occupation,
    rating: params.rating,
    cleanliness: params.cleanliness,
    food: params.food,
    safety: params.safety,
    valueForMoney: params.valueForMoney,
    comment: params.comment,
    stayDuration: params.stayDuration,
    createdAt: new Date().toISOString(),
  };
  pg.reviews.unshift(rev);
  pg.reviewCount = pg.reviews.length;
  pg.avgRating =
    Math.round((pg.reviews.reduce((s, r) => s + r.rating, 0) / pg.reviews.length) * 10) / 10;
  persistFallbackStore(store);
  return rev;
}

export async function createListingReport(params: {
  pgId: string;
  reporter: SessionUser;
  reason: string;
  details?: string;
}): Promise<ListingReportDTO> {
  if (await isPostgresConnected()) {
    const rep = await prisma.listingReport.create({
      data: {
        pgId: params.pgId,
        reporterId: params.reporter.id,
        reason: params.reason,
        details: params.details,
      },
      include: { pg: true, reporter: true },
    });
    return {
      id: rep.id,
      pgId: rep.pgId,
      pgTitle: rep.pg.title,
      pgSlug: rep.pg.slug,
      pgCity: rep.pg.city,
      reporterId: rep.reporterId,
      reporterName: rep.reporter.name,
      reason: rep.reason,
      details: rep.details,
      status: rep.status,
      adminResolution: rep.adminResolution,
      createdAt: rep.createdAt.toISOString(),
    };
  }

  const store = getFallbackStore();
  const pg = store.listings.find((p) => p.id === params.pgId);
  if (!pg) throw new Error("PG not found");
  const report: ListingReportDTO = {
    id: `report_${Date.now()}`,
    pgId: pg.id,
    pgTitle: pg.title,
    pgSlug: pg.slug,
    pgCity: pg.city,
    reporterId: params.reporter.id,
    reporterName: params.reporter.name,
    reason: params.reason,
    details: params.details,
    status: "OPEN",
    createdAt: new Date().toISOString(),
  };
  store.reports.unshift(report);
  persistFallbackStore(store);
  return report;
}

// ==================== OWNER DASHBOARD ====================

export async function getOwnerDashboardData(owner: SessionUser) {
  if (await isPostgresConnected()) {
    const whereClause = owner.role === "ADMIN" ? {} : { ownerId: owner.id };
    const [listings, visits, leads] = await Promise.all([
      prisma.pgListing.findMany({
        where: whereClause,
        include: {
          owner: { select: { id: true, name: true, phone: true } },
          sharingOptions: true,
          nearbyPlaces: true,
          reviews: { include: { tenant: { select: { name: true, occupation: true } } } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.visitRequest.findMany({
        where: owner.role === "ADMIN" ? {} : { pg: { ownerId: owner.id } },
        include: { pg: true, tenant: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.lead.findMany({
        where: whereClause,
        include: { pg: true, tenant: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return {
      listings: listings.map((r) => mapPrismaPgToDTO(r, owner)),
      visits: visits.map((v) => ({
        id: v.id,
        pgId: v.pgId,
        pgTitle: v.pg.title,
        pgSlug: v.pg.slug,
        pgCity: v.pg.city,
        tenantId: v.tenantId,
        tenantName: v.tenant.name,
        tenantPhone: v.tenant.phone || v.tenant.email || "",
        sharingType: v.sharingType,
        preferredDate: v.preferredDate.toISOString(),
        preferredSlot: v.preferredSlot,
        message: v.message,
        status: v.status,
        ownerNote: v.ownerNote,
        createdAt: v.createdAt.toISOString(),
      })),
      leads: leads.map((l) => ({
        id: l.id,
        pgId: l.pgId,
        pgTitle: l.pg.title,
        tenantId: l.tenantId,
        tenantName: l.tenant.name,
        tenantPhone: l.tenant.phone || l.tenant.email || "",
        source: l.source,
        note: l.note,
        contacted: l.contacted,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  }

  const store = getFallbackStore();
  const listings = store.listings.filter((p) => owner.role === "ADMIN" || p.ownerId === owner.id);
  const ownedIds = new Set(listings.map((l) => l.id));
  return {
    listings,
    visits: store.visits.filter((v) => ownedIds.has(v.pgId)),
    leads: store.leads.filter((l) => ownedIds.has(l.pgId)),
  };
}

function slugifyTitle(title: string, city: string): string {
  const base = `${title}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function createOwnerPgListing(
  owner: SessionUser,
  input: any
): Promise<PgListingDTO> {
  const slug = slugifyTitle(input.title, input.city);

  if (await isPostgresConnected()) {
    const created = await prisma.pgListing.create({
      data: {
        slug,
        title: input.title,
        description: input.description,
        propertyType: input.propertyType || "PG",
        gender: input.gender,
        city: input.city,
        locality: input.locality,
        address: input.address,
        pincode: input.pincode,
        latitude: input.latitude,
        longitude: input.longitude,
        nearestCollegeOrOffice: input.nearestCollegeOrOffice,
        distanceToLandmarkKm: input.distanceToLandmarkKm,
        securityDeposit: input.securityDeposit,
        noticePeriodDays: input.noticePeriodDays ?? 30,
        curfewTime: input.curfewTime,
        foodIncluded: input.foodIncluded,
        foodType: input.foodType ?? "Veg",
        foodMenu: input.foodMenu,
        ac: input.ac,
        wifi: input.wifi,
        attachedWashroom: input.attachedWashroom,
        laundry: input.laundry,
        parking: input.parking,
        powerBackup: input.powerBackup ?? true,
        cctv: input.cctv ?? true,
        housekeeping: input.housekeeping ?? true,
        photos: input.photos,
        houseRules: input.houseRules,
        // Listings ALWAYS start in PENDING_VERIFICATION and go LIVE only after Admin approval
        status: "PENDING_VERIFICATION",
        isFieldVerified: false,
        isSampleData: false,
        ownerId: owner.id,
        sharingOptions: {
          create: input.sharingOptions.map((s: any) => ({
            sharingType: s.sharingType,
            monthlyRent: s.monthlyRent,
            totalBeds: s.totalBeds,
            availableBeds: s.availableBeds,
            roomSizeSqFt: s.roomSizeSqFt ?? undefined,
            acAvailable: s.acAvailable ?? input.ac,
            attachedWashroom: s.attachedWashroom ?? input.attachedWashroom,
          })),
        },
        nearbyPlaces: {
          create: [
            {
              name: input.nearestCollegeOrOffice,
              category: "COLLEGE",
              distanceKm: input.distanceToLandmarkKm,
              walkMinutes: Math.max(3, Math.round(input.distanceToLandmarkKm * 13)),
            },
          ],
        },
      },
      include: {
        owner: { select: { id: true, name: true, phone: true } },
        sharingOptions: true,
        nearbyPlaces: true,
        reviews: true,
      },
    });
    return mapPrismaPgToDTO(created, owner);
  }

  const store = getFallbackStore();
  const id = `pg_custom_${Date.now()}`;
  const sharingOptions: SharingOptionDTO[] = input.sharingOptions.map((s: any, idx: number) => ({
    id: `so_${Date.now()}_${idx}`,
    sharingType: s.sharingType,
    monthlyRent: Number(s.monthlyRent),
    totalBeds: Number(s.totalBeds),
    availableBeds: Number(s.availableBeds),
    roomSizeSqFt: s.roomSizeSqFt ?? null,
    acAvailable: Boolean(s.acAvailable),
    attachedWashroom: Boolean(s.attachedWashroom),
  }));

  const created: PgListingDTO = {
    id,
    slug,
    title: input.title,
    description: input.description,
    propertyType: input.propertyType || "PG",
    gender: input.gender,
    city: input.city,
    locality: input.locality,
    address: input.address,
    pincode: input.pincode,
    latitude: Number(input.latitude),
    longitude: Number(input.longitude),
    nearestCollegeOrOffice: input.nearestCollegeOrOffice,
    distanceToLandmarkKm: Number(input.distanceToLandmarkKm),
    securityDeposit: Number(input.securityDeposit),
    noticePeriodDays: Number(input.noticePeriodDays ?? 30),
    curfewTime: input.curfewTime,
    foodIncluded: Boolean(input.foodIncluded),
    foodType: input.foodType ?? "Veg",
    foodMenu: input.foodMenu,
    ac: Boolean(input.ac),
    wifi: Boolean(input.wifi),
    attachedWashroom: Boolean(input.attachedWashroom),
    laundry: Boolean(input.laundry),
    parking: Boolean(input.parking),
    powerBackup: Boolean(input.powerBackup ?? true),
    cctv: Boolean(input.cctv ?? true),
    housekeeping: Boolean(input.housekeeping ?? true),
    photos: input.photos,
    houseRules: input.houseRules,
    status: "PENDING_VERIFICATION",
    isFieldVerified: false,
    isSampleData: false,
    ownerId: owner.id,
    ownerName: owner.name,
    ownerPhone: owner.phone,
    ownerPhoneRevealed: true,
    sharingOptions,
    nearbyPlaces: [
      {
        id: `np_${Date.now()}`,
        name: input.nearestCollegeOrOffice,
        category: "COLLEGE",
        distanceKm: Number(input.distanceToLandmarkKm),
        walkMinutes: Math.max(3, Math.round(Number(input.distanceToLandmarkKm) * 13)),
      },
    ],
    reviews: [],
    avgRating: 0,
    reviewCount: 0,
    startingRent: Math.min(...sharingOptions.map((s) => s.monthlyRent)),
    totalAvailableBeds: sharingOptions.reduce((sum, s) => sum + s.availableBeds, 0),
    createdAt: new Date().toISOString(),
  };

  store.listings.unshift(created);
  persistFallbackStore(store);
  return created;
}

export async function updateOwnerPgListing(
  pgId: string,
  owner: SessionUser,
  patch: {
    title?: string;
    description?: string;
    securityDeposit?: number;
    curfewTime?: string;
    foodIncluded?: boolean;
    ac?: boolean;
    wifi?: boolean;
    attachedWashroom?: boolean;
    laundry?: boolean;
    parking?: boolean;
    sharingOptions?: Array<{
      id?: string;
      sharingType: SharingType;
      monthlyRent: number;
      totalBeds: number;
      availableBeds: number;
      acAvailable?: boolean;
      attachedWashroom?: boolean;
    }>;
  }
): Promise<PgListingDTO | null> {
  if (await isPostgresConnected()) {
    const existing = await prisma.pgListing.findUnique({ where: { id: pgId } });
    if (!existing) return null;
    if (existing.ownerId !== owner.id && owner.role !== "ADMIN") return null;

    if (patch.sharingOptions) {
      await prisma.sharingOption.deleteMany({ where: { pgId } });
      await prisma.sharingOption.createMany({
        data: patch.sharingOptions.map((s) => ({
          pgId,
          sharingType: s.sharingType,
          monthlyRent: s.monthlyRent,
          totalBeds: s.totalBeds,
          availableBeds: Math.min(s.availableBeds, s.totalBeds),
          acAvailable: s.acAvailable ?? patch.ac ?? existing.ac,
          attachedWashroom: s.attachedWashroom ?? patch.attachedWashroom ?? existing.attachedWashroom,
        })),
      });
    }

    const updated = await prisma.pgListing.update({
      where: { id: pgId },
      data: {
        title: patch.title ?? existing.title,
        description: patch.description ?? existing.description,
        securityDeposit: patch.securityDeposit ?? existing.securityDeposit,
        curfewTime: patch.curfewTime ?? existing.curfewTime,
        foodIncluded: patch.foodIncluded ?? existing.foodIncluded,
        ac: patch.ac ?? existing.ac,
        wifi: patch.wifi ?? existing.wifi,
        attachedWashroom: patch.attachedWashroom ?? existing.attachedWashroom,
        laundry: patch.laundry ?? existing.laundry,
        parking: patch.parking ?? existing.parking,
      },
      include: {
        owner: { select: { id: true, name: true, phone: true } },
        sharingOptions: true,
        nearbyPlaces: true,
        reviews: { include: { tenant: { select: { name: true, occupation: true } } } },
      },
    });
    return mapPrismaPgToDTO(updated, owner);
  }

  const store = getFallbackStore();
  const idx = store.listings.findIndex((p) => p.id === pgId);
  if (idx < 0) return null;
  const current = store.listings[idx];
  if (current.ownerId !== owner.id && owner.role !== "ADMIN") return null;

  const updatedSharing = patch.sharingOptions
    ? patch.sharingOptions.map((s, i) => ({
        id: s.id || `so_${Date.now()}_${i}`,
        sharingType: s.sharingType,
        monthlyRent: Number(s.monthlyRent),
        totalBeds: Number(s.totalBeds),
        availableBeds: Math.min(Number(s.availableBeds), Number(s.totalBeds)),
        acAvailable: s.acAvailable ?? current.ac,
        attachedWashroom: s.attachedWashroom ?? current.attachedWashroom,
      }))
    : current.sharingOptions;

  const updated: PgListingDTO = {
    ...current,
    title: patch.title ?? current.title,
    description: patch.description ?? current.description,
    securityDeposit: patch.securityDeposit ?? current.securityDeposit,
    curfewTime: patch.curfewTime ?? current.curfewTime,
    foodIncluded: patch.foodIncluded ?? current.foodIncluded,
    ac: patch.ac ?? current.ac,
    wifi: patch.wifi ?? current.wifi,
    attachedWashroom: patch.attachedWashroom ?? current.attachedWashroom,
    laundry: patch.laundry ?? current.laundry,
    parking: patch.parking ?? current.parking,
    sharingOptions: updatedSharing,
    startingRent: Math.min(...updatedSharing.map((s) => s.monthlyRent)),
    totalAvailableBeds: updatedSharing.reduce((sum, s) => sum + s.availableBeds, 0),
  };
  store.listings[idx] = updated;
  persistFallbackStore(store);
  return updated;
}

export async function updateVisitStatusByOwner(
  visitId: string,
  owner: SessionUser,
  status: VisitStatus,
  ownerNote?: string
): Promise<VisitRequestDTO | null> {
  if (await isPostgresConnected()) {
    const visit = await prisma.visitRequest.findUnique({
      where: { id: visitId },
      include: { pg: true },
    });
    if (!visit) return null;
    if (visit.pg.ownerId !== owner.id && owner.role !== "ADMIN") return null;

    const updated = await prisma.visitRequest.update({
      where: { id: visitId },
      data: { status, ownerNote },
      include: { pg: true, tenant: true },
    });
    return {
      id: updated.id,
      pgId: updated.pgId,
      pgTitle: updated.pg.title,
      pgSlug: updated.pg.slug,
      pgCity: updated.pg.city,
      tenantId: updated.tenantId,
      tenantName: updated.tenant.name,
      tenantPhone: updated.tenant.phone || updated.tenant.email || "",
      sharingType: updated.sharingType,
      preferredDate: updated.preferredDate.toISOString(),
      preferredSlot: updated.preferredSlot,
      message: updated.message,
      status: updated.status,
      ownerNote: updated.ownerNote,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  const store = getFallbackStore();
  const visit = store.visits.find((v) => v.id === visitId);
  if (!visit) return null;
  visit.status = status;
  if (ownerNote !== undefined) visit.ownerNote = ownerNote;
  persistFallbackStore(store);
  return visit;
}

// ==================== ADMIN PANEL ====================

export async function getAdminDashboardData(admin: SessionUser) {
  if (await isPostgresConnected()) {
    const [listings, reports] = await Promise.all([
      prisma.pgListing.findMany({
        include: {
          owner: { select: { id: true, name: true, phone: true } },
          sharingOptions: true,
          nearbyPlaces: true,
          reviews: { include: { tenant: { select: { name: true, occupation: true } } } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.listingReport.findMany({
        include: { pg: true, reporter: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return {
      listings: listings.map((l) => mapPrismaPgToDTO(l, admin)),
      reports: reports.map((r) => ({
        id: r.id,
        pgId: r.pgId,
        pgTitle: r.pg.title,
        pgSlug: r.pg.slug,
        pgCity: r.pg.city,
        reporterId: r.reporterId,
        reporterName: r.reporter.name,
        reason: r.reason,
        details: r.details,
        status: r.status,
        adminResolution: r.adminResolution,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  }

  const store = getFallbackStore();
  return {
    listings: store.listings,
    reports: store.reports,
  };
}

export async function verifyListingAsAdmin(params: {
  pgId: string;
  admin: SessionUser;
  action: "APPROVE" | "REJECT" | "SUSPEND";
  isFieldVerified?: boolean;
  notes?: string;
}): Promise<PgListingDTO | null> {
  const newStatus: ListingStatus =
    params.action === "APPROVE"
      ? "LIVE"
      : params.action === "REJECT"
      ? "REJECTED"
      : "SUSPENDED";

  if (await isPostgresConnected()) {
    const updated = await prisma.pgListing.update({
      where: { id: params.pgId },
      data: {
        status: newStatus,
        isFieldVerified: params.action === "APPROVE" ? Boolean(params.isFieldVerified ?? true) : false,
        verificationNotes: params.action === "APPROVE" ? params.notes || "Verified PG-only & approved by Admin" : undefined,
        rejectionReason: params.action !== "APPROVE" ? params.notes || "Rejected by Admin moderation" : null,
        verifiedAt: params.action === "APPROVE" ? new Date() : null,
        verifiedById: params.admin.id,
      },
      include: {
        owner: { select: { id: true, name: true, phone: true } },
        sharingOptions: true,
        nearbyPlaces: true,
        reviews: { include: { tenant: { select: { name: true, occupation: true } } } },
      },
    });
    return mapPrismaPgToDTO(updated, params.admin);
  }

  const store = getFallbackStore();
  const pg = store.listings.find((p) => p.id === params.pgId);
  if (!pg) return null;
  pg.status = newStatus;
  pg.isFieldVerified = params.action === "APPROVE" ? Boolean(params.isFieldVerified ?? true) : false;
  if (params.action === "APPROVE") {
    pg.verificationNotes = params.notes || "Verified PG-only & approved by Admin";
    pg.rejectionReason = null;
    pg.verifiedAt = new Date().toISOString();
  } else {
    pg.rejectionReason = params.notes || "Rejected by Admin moderation";
  }
  persistFallbackStore(store);
  return pg;
}

export async function resolveReportAsAdmin(params: {
  reportId: string;
  admin: SessionUser;
  status: ReportStatus;
  resolution: string;
  suspendListing?: boolean;
}): Promise<ListingReportDTO | null> {
  if (await isPostgresConnected()) {
    const updated = await prisma.listingReport.update({
      where: { id: params.reportId },
      data: {
        status: params.status,
        adminResolution: params.resolution,
        resolvedById: params.admin.id,
      },
      include: { pg: true, reporter: true },
    });

    if (params.suspendListing) {
      await prisma.pgListing.update({
        where: { id: updated.pgId },
        data: { status: "SUSPENDED", rejectionReason: `Suspended via report: ${params.resolution}` },
      });
    }

    return {
      id: updated.id,
      pgId: updated.pgId,
      pgTitle: updated.pg.title,
      pgSlug: updated.pg.slug,
      pgCity: updated.pg.city,
      reporterId: updated.reporterId,
      reporterName: updated.reporter.name,
      reason: updated.reason,
      details: updated.details,
      status: updated.status,
      adminResolution: updated.adminResolution,
      createdAt: updated.createdAt.toISOString(),
    };
  }

  const store = getFallbackStore();
  const rep = store.reports.find((r) => r.id === params.reportId);
  if (!rep) return null;
  rep.status = params.status;
  rep.adminResolution = params.resolution;
  if (params.suspendListing) {
    const pg = store.listings.find((p) => p.id === rep.pgId);
    if (pg) {
      pg.status = "SUSPENDED";
      pg.rejectionReason = `Suspended via report: ${params.resolution}`;
    }
  }
  persistFallbackStore(store);
  return rep;
}

export function getEnvStatus() {
  return {
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    googleMapsConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
    pythonServiceUrl: process.env.PYTHON_SERVICE_URL || null,
    sampleFallbackExists: fs.existsSync(path.join(process.cwd(), "src/data/sample-pgs.ts")),
  };
}
