import { z } from "zod";
import { isValidIndianCity } from "./geo";

const FORBIDDEN_NON_RENTAL_PATTERNS: Array<{ regex: RegExp; message: string }> = [
  { regex: /\bopen\s+plot(s)?\b|\bresidential\s+plot(s)?\b|\bland\s+for\s+sale\b/i, message: "Plots & raw land listings are not allowed on JustNest." },
  { regex: /\bfor\s+sale\b/i, message: "Outright property sales are not allowed on JustNest (rental stays & homes only)." },
  { regex: /\bbuy\s+(home|house|flat|plot|apartment|villa)\b/i, message: "Property buy/sell ads are not allowed on JustNest (rentals only)." },
  { regex: /\bcommercial\s+(space|office|shop|showroom)\b/i, message: "Commercial spaces are not allowed on JustNest (residential stays only)." },
];

export const sharingOptionInputSchema = z.object({
  sharingType: z.enum([
    "SINGLE",
    "DOUBLE",
    "TRIPLE",
    "FOUR_PLUS",
    "STUDIO",
    "ONE_BHK",
    "TWO_BHK",
    "THREE_BHK",
  ]),
  monthlyRent: z.number().int().min(1500, "Monthly rent must be at least ₹1,500").max(350000),
  totalBeds: z.number().int().min(1, "Total beds/units must be at least 1").max(500),
  availableBeds: z.number().int().min(0).max(500),
  roomSizeSqFt: z.number().int().min(40).max(15000).optional().nullable(),
  acAvailable: z.boolean().default(false),
  attachedWashroom: z.boolean().default(false),
});

export const pgListingInputSchema = z.object({
  propertyType: z.enum(["PG", "APARTMENT", "INDEPENDENT_HOUSE"], {
    errorMap: () => ({
      message: "Property type must be PG, Apartment, or Independent House.",
    }),
  }),
  pgOnlyConfirmed: z.literal(true, {
    errorMap: () => ({
      message: "You must confirm that this listing complies with JustNest residential rental policy.",
    }),
  }),
  title: z.string().min(6, "Title must be at least 6 characters").max(120),
  description: z.string().min(20, "Description must be at least 20 characters").max(2000),
  gender: z.enum(["BOYS", "GIRLS", "CO_LIVING", "FAMILY", "ALL"]),
  city: z
    .string()
    .min(2)
    .max(60)
    .refine((c) => isValidIndianCity(c), {
      message: "Enter a valid Indian city name (e.g. Bengaluru, Mumbai, Delhi, Gurugram, Pune).",
    }),
  locality: z.string().min(2).max(100),
  address: z.string().min(8).max(250),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit Indian pincode"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  nearestCollegeOrOffice: z.string().min(2).max(120),
  distanceToLandmarkKm: z.number().min(0.1).max(40),
  securityDeposit: z.number().int().min(0).max(1000000),
  noticePeriodDays: z.number().int().min(0).max(180).default(30),
  curfewTime: z.string().min(2).max(40),
  foodIncluded: z.boolean(),
  foodType: z.string().min(2).max(40).default("Veg"),
  foodMenu: z.object({
    breakfast: z.string(),
    lunch: z.string(),
    snacks: z.string(),
    dinner: z.string(),
    specialSunday: z.string().optional(),
  }),
  ac: z.boolean(),
  wifi: z.boolean(),
  attachedWashroom: z.boolean(),
  laundry: z.boolean(),
  parking: z.boolean(),
  powerBackup: z.boolean().default(true),
  cctv: z.boolean().default(true),
  housekeeping: z.boolean().default(true),
  photos: z
    .array(
      z
        .string()
        .refine(
          (val) =>
            val.startsWith("https://") ||
            val.startsWith("http://") ||
            val.startsWith("/uploads/") ||
            val.startsWith("data:image/"),
          "Each photo must be a valid image URL or uploaded image"
        )
    )
    .min(1, "Add at least 1 property photo"),
  houseRules: z.array(z.string().min(2)).min(1, "Add at least 1 house rule"),
  sharingOptions: z.array(sharingOptionInputSchema).min(1, "Add at least 1 room / unit configuration"),
});

export type PgListingInput = z.infer<typeof pgListingInputSchema>;

const ALLOWED_TYPES = new Set(["PG", "APARTMENT", "INDEPENDENT_HOUSE"]);

export function validatePgOnlyContent(input: {
  propertyType?: string;
  pgOnlyConfirmed?: boolean;
  title: string;
  description: string;
  sharingOptions: Array<{ sharingType: string; totalBeds: number; availableBeds: number }>;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!input.propertyType || !ALLOWED_TYPES.has(input.propertyType)) {
    errors.push(
      "Property type must be PG, Apartment, or Independent House. Commercial spaces, plots, and sales are forbidden."
    );
  }
  if (!input.pgOnlyConfirmed) {
    errors.push("Owner must confirm residential rental policy compliance.");
  }

  const text = `${input.title} ${input.description}`;
  for (const rule of FORBIDDEN_NON_RENTAL_PATTERNS) {
    if (rule.regex.test(text)) {
      errors.push(rule.message);
    }
  }

  if (!input.sharingOptions || input.sharingOptions.length === 0) {
    errors.push("At least one room/sharing or BHK configuration is required.");
  } else {
    for (const opt of input.sharingOptions) {
      if (opt.availableBeds > opt.totalBeds) {
        errors.push(`${opt.sharingType}: available units/beds cannot exceed total units/beds.`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export async function validateWithPythonService(input: PgListingInput): Promise<{ valid: boolean; errors: string[] }> {
  const local = validatePgOnlyContent(input);
  if (!local.valid) return local;

  const pythonUrl = process.env.PYTHON_SERVICE_URL;
  if (!pythonUrl) return local;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${pythonUrl}/api/validate-pg-listing`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        property_type: input.propertyType,
        city: input.city,
        title: input.title,
        description: input.description,
        pg_only_confirmed: input.pgOnlyConfirmed,
        sharing_options: input.sharingOptions.map((s) => ({
          sharing_type: s.sharingType,
          monthly_rent: s.monthlyRent,
          total_beds: s.totalBeds,
          available_beds: s.availableBeds,
        })),
      }),
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = (await res.json()) as { valid: boolean; errors: string[] };
      return { valid: data.valid, errors: data.errors ?? [] };
    }
  } catch {
    // Graceful fallback when Python microservice is not running locally
  }
  return local;
}
