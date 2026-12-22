import type { MetadataRoute } from "next";
import { RESORT_INFO, ROOMS } from "@/config/resort";

const LAST_MOD = new Date("2026-12-22T00:00:00Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "",
    "/rooms",
    "/dining",
    "/packages",
    "/weddings",
    "/gallery",
    "/explore-nainital",
    "/about",
    "/contact",
    "/book",
    "/cancellation",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${RESORT_INFO.siteUrl}${path || "/"}`,
    lastModified: LAST_MOD,
    changeFrequency: path === "" || path === "/rooms" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/rooms" || path === "/book" ? 0.9 : 0.7,
  }));

  for (const room of ROOMS) {
    entries.push({
      url: `${RESORT_INFO.siteUrl}/rooms/${room.slug}`,
      lastModified: LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  return entries;
}
