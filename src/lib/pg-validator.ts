import { z } from "zod";
import { DELHI_NCR_CITIES, isDelhiNcrCity } from "./geo";

const FORBIDDEN_NON_PG_PATTERNS: Array<{ regex: RegExp; message: string }> = [
  { regex: /\b[1-5]\s*bhk\b/i, message: "BHK apartments/flats are not allowed on JustNest (PGs only)." },
  { regex: /\bflat(s)?\b/i, message: "Flats are not allowed on JustNest (PGs only)." },
  { regex: /\bapartment(s)?\b/i, message: "Apartments are not allowed on JustNest (PGs only)." },
  { regex: /\bplot(s)?\b/i, message: "Plots are not allowed on JustNest (PGs only)." },
  { regex: /\bvilla(s)?\b/i, message: "Villas are not allowed on JustNest (PGs only)." },
  { regex: /\bduplex\b/i, message: "Duplex homes are not allowed on JustNest (PGs only)." },
  { regex: /\bfull[\s-]*house\b/i, message: "Full-house rentals are not allowed on JustNest (PGs only)." },
  { regex: /\bindependent[\s-]*house\b/i, message: "Independent houses are not allowed on JustNest (PGs only)." },
  { regex: /\bfor\s+sale\b/i, message: "Property sales are not allowed on JustNest (PGs only)." },
  { regex: /\bbuy\s+(home|house|flat|plot)\b/i, message: "Property sales are not allowed on JustNest (PGs only)." },
  { regex: /\bcommercial\s+space\b/i, message: "Commercial listings are not allowed on JustNest (PGs only)." },
];

export const sharingOptionInputSchema = z.object({
  sharingType: z.enum(["SINGLE", "DOUBLE", "TRIPLE", "FOUR_PLUS"]),
  monthlyRent: z.number().int().min(1500, "Monthly PG rent must be at least ₹1,500").max(100000),
  totalBeds: z.number().int().min(1, "Total beds must be at least 1").max(500),
  availableBeds: z.number().int().min(0).max(500),
  roomSizeSqFt: z.number().int().min(40).max(1000).optional().nullable(),
  acAvailable: z.boolean().default(false),
  attachedWashroom: z.boolean().default(false),
});

export const pgListingInputSchema = z.object({
  propertyType: z.literal("PG", {
    errorMap: () => ({ message: "Only PG (Paying Guest) listings are permitted on JustNest." }),
  }),
  pgOnlyConfirmed: z.literal(true, {
    errorMap: () => ({ message: "You must confirm that this listing is strictly a PG accommodation." }),
  }),
  title: z.string().min(6, "Title must be at least 6 characters").max(120),
  description: z.string().min(20, "Description must be at least 20 characters").max(2000),
  gender: z.enum(["BOYS", "GIRLS", "CO_LIVING"]),
  city: z
    .string()
    .min(2)
    .max(60)
    .refine((c) => isDelhiNcrCity(c), {
      message: `JustNest currently serves Delhi NCR cities only (${DELHI_NCR_CITIES.join(", ")}).`,
    }),
  locality: z.string().min(2).max(100),
  address: z.string().min(8).max(250),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit Indian pincode"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  nearestCollegeOrOffice: z.string().min(2).max(120),
  distanceToLandmarkKm: z.number().min(0.1).max(30),
  securityDeposit: z.number().int().min(0).max(100000),
  noticePeriodDays: z.number().int().min(0).max(90).default(30),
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
    .min(1, "Add at least 1 PG photo"),
  houseRules: z.array(z.string().min(2)).min(1, "Add at least 1 house rule"),
  sharingOptions: z.array(sharingOptionInputSchema).min(1, "Add at least 1 sharing bed option"),
});

export type PgListingInput = z.infer<typeof pgListingInputSchema>;

export function validatePgOnlyContent(input: {
  propertyType?: string;
  pgOnlyConfirmed?: boolean;
  title: string;
  description: string;
  sharingOptions: Array<{ sharingType: string; totalBeds: number; availableBeds: number }>;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (input.propertyType !== "PG") {
    errors.push("Property type must strictly be PG. Flats, plots, sales, and full-house rentals are forbidden.");
  }
  if (!input.pgOnlyConfirmed) {
    errors.push("Owner must confirm PG-only policy compliance.");
  }

  const text = `${input.title} ${input.description}`;
  for (const rule of FORBIDDEN_NON_PG_PATTERNS) {
    if (rule.regex.test(text)) {
      errors.push(rule.message);
    }
  }

  if (!input.sharingOptions || input.sharingOptions.length === 0) {
    errors.push("At least one bed/sharing option is required.");
  } else {
    for (const opt of input.sharingOptions) {
      if (opt.availableBeds > opt.totalBeds) {
        errors.push(`${opt.sharingType}: available beds cannot exceed total beds.`);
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
