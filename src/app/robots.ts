import type { MetadataRoute } from "next";
import { RESORT_INFO } from "@/config/resort";
import { isDemoModeServer } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const demo = isDemoModeServer();
  if (demo) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/manage-booking"],
    },
    sitemap: `${RESORT_INFO.siteUrl}/sitemap.xml`,
  };
}
