import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return { rules: [{ userAgent: "*", allow: ["/", "/tours", "/destinations", "/about", "/blog", "/gallery", "/contact", "/testimonials"], disallow: ["/admin", "/api"] }], sitemap: `${base.replace(/\/$/, "")}/sitemap.xml` };
}
