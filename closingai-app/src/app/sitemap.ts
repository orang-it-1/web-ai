import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://closingai.id";
  return [
    "",
    "/features",
    "/how-it-works",
    "/solutions",
    "/solutions/skincare",
    "/solutions/fashion",
    "/pricing",
    "/demo",
    "/faq",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
}
