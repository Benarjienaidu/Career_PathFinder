import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL || "https://career-pathfinder.vercel.app";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard", "/roadmap", "/assessment", "/diagnostic", "/prep"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
