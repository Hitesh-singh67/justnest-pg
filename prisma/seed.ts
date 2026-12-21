import { PrismaClient } from "@prisma/client";
import {
  SAMPLE_USERS,
  SAMPLE_PG_LISTINGS,
  SAMPLE_VISITS,
  SAMPLE_LEADS,
  SAMPLE_REPORTS,
} from "../src/data/sample-pgs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding JustNest PostgreSQL database with Pan-India PGs, Apartments & Independent Houses...");

  for (const user of SAMPLE_USERS) {
    await prisma.user.upsert({
      where: { phone: user.phone },
      update: {
        name: user.name,
        email: user.email,
        role: user.role,
        occupation: user.occupation,
        isVerified: user.isVerified,
      },
      create: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        occupation: user.occupation,
        isVerified: user.isVerified,
      },
    });
  }

  for (const pg of SAMPLE_PG_LISTINGS) {
    await prisma.pgListing.upsert({
      where: { slug: pg.slug },
      update: {
        title: pg.title,
        description: pg.description,
        status: pg.status,
        isFieldVerified: pg.isFieldVerified,
        isSampleData: true,
      },
      create: {
        id: pg.id,
        slug: pg.slug,
        title: pg.title,
        description: pg.description,
        propertyType: pg.propertyType || "PG",
        gender: pg.gender,
        city: pg.city,
        locality: pg.locality,
        address: pg.address,
        pincode: pg.pincode,
        latitude: pg.latitude,
        longitude: pg.longitude,
        nearestCollegeOrOffice: pg.nearestCollegeOrOffice,
        distanceToLandmarkKm: pg.distanceToLandmarkKm,
        securityDeposit: pg.securityDeposit,
        noticePeriodDays: pg.noticePeriodDays,
        curfewTime: pg.curfewTime,
        foodIncluded: pg.foodIncluded,
        foodType: pg.foodType,
        foodMenu: pg.foodMenu as unknown as object,
        ac: pg.ac,
        wifi: pg.wifi,
        attachedWashroom: pg.attachedWashroom,
        laundry: pg.laundry,
        parking: pg.parking,
        powerBackup: pg.powerBackup,
        cctv: pg.cctv,
        housekeeping: pg.housekeeping,
        photos: pg.photos,
        houseRules: pg.houseRules,
        status: pg.status,
        isFieldVerified: pg.isFieldVerified,
        verificationNotes: pg.verificationNotes,
        verifiedAt: pg.verifiedAt ? new Date(pg.verifiedAt) : null,
        verifiedById: pg.status === "LIVE" ? "user_admin_1" : null,
        isSampleData: true,
        ownerId: pg.ownerId,
        sharingOptions: {
          create: pg.sharingOptions.map((s) => ({
            sharingType: s.sharingType,
            monthlyRent: s.monthlyRent,
            totalBeds: s.totalBeds,
            availableBeds: s.availableBeds,
            roomSizeSqFt: s.roomSizeSqFt ?? undefined,
            acAvailable: s.acAvailable,
            attachedWashroom: s.attachedWashroom,
          })),
        },
        nearbyPlaces: {
          create: pg.nearbyPlaces.map((n) => ({
            name: n.name,
            category: n.category,
            distanceKm: n.distanceKm,
            walkMinutes: n.walkMinutes,
          })),
        },
      },
    });

    for (const rev of pg.reviews) {
      await prisma.review.upsert({
        where: { id: rev.id },
        update: {},
        create: {
          id: rev.id,
          pgId: pg.id,
          tenantId: rev.tenantId,
          rating: rev.rating,
          cleanliness: rev.cleanliness,
          food: rev.food,
          safety: rev.safety,
          valueForMoney: rev.valueForMoney,
          comment: rev.comment,
          stayDuration: rev.stayDuration,
        },
      });
    }
  }

  // Sample shortlist for demo tenant
  await prisma.shortlist.upsert({
    where: { userId_pgId: { userId: "user_tenant_1", pgId: "pg_mrt_1" } },
    update: {},
    create: { userId: "user_tenant_1", pgId: "pg_mrt_1" },
  });
  await prisma.shortlist.upsert({
    where: { userId_pgId: { userId: "user_tenant_1", pgId: "pg_ggn_1" } },
    update: {},
    create: { userId: "user_tenant_1", pgId: "pg_ggn_1" },
  });

  for (const v of SAMPLE_VISITS) {
    await prisma.visitRequest.upsert({
      where: { id: v.id },
      update: {},
      create: {
        id: v.id,
        pgId: v.pgId,
        tenantId: v.tenantId,
        sharingType: v.sharingType ?? undefined,
        preferredDate: new Date(v.preferredDate),
        preferredSlot: v.preferredSlot,
        message: v.message,
        status: v.status,
        ownerNote: v.ownerNote,
      },
    });
  }

  for (const lead of SAMPLE_LEADS) {
    await prisma.lead.upsert({
      where: { id: lead.id },
      update: {},
      create: {
        id: lead.id,
        pgId: lead.pgId,
        tenantId: lead.tenantId,
        ownerId: lead.pgId.startsWith("pg_mrt") ? "user_owner_meerut" : "user_owner_ggn",
        source: lead.source,
        note: lead.note,
        contacted: lead.contacted,
      },
    });
  }

  for (const rep of SAMPLE_REPORTS) {
    await prisma.listingReport.upsert({
      where: { id: rep.id },
      update: {},
      create: {
        id: rep.id,
        pgId: rep.pgId,
        reporterId: rep.reporterId,
        reason: rep.reason,
        details: rep.details,
        status: rep.status,
      },
    });
  }

  console.log("Seeding complete: Meerut & Gurugram sample PGs, users, visits, leads, and reports ready.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
