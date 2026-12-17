import type { MetadataRoute } from "next";
import { listPublicPgs } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const { pgs } = await listPublicPgs({}, null);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/search`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${baseUrl}/compare`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${baseUrl}/login`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const pgRoutes: MetadataRoute.Sitemap = pgs.map((pg) => ({
    url: `${baseUrl}/pg/${pg.slug}`,
    lastModified: new Date(pg.createdAt),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  return [...staticRoutes, ...pgRoutes];
}
