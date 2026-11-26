import type { MetadataRoute } from "next";
import { INSIGHT_ARTICLES, INSIGHT_CATEGORIES } from "@/lib/articles";
import { INDUSTRIES, PRODUCTS, SERVICES, SOLUTIONS } from "@/lib/site-content";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nafdiglobal.com";
  const staticPaths = [
    "",
    "/about",
    "/solutions",
    "/services",
    "/products",
    "/industries",
    "/insights",
    "/careers",
    "/contact",
    "/request-consultation",
    "/login",
    "/register",
    "/privacy-policy",
    "/terms-of-service",
    "/cookie-policy",
  ];

  const dynamicPaths = [
    ...SOLUTIONS.map((s) => `/solutions/${s.slug}`),
    ...SERVICES.map((s) => `/services/${s.slug}`),
    ...PRODUCTS.map((p) => `/products/${p.slug}`),
    ...INDUSTRIES.map((i) => `/industries/${i.slug}`),
    ...INSIGHT_CATEGORIES.map((c) => `/insights/category/${c.slug}`),
    ...INSIGHT_ARTICLES.map((a) => `/insights/${a.slug}`),
  ];

  return [...staticPaths, ...dynamicPaths].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
}
