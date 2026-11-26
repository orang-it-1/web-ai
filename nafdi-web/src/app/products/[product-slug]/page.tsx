import { notFound } from "next/navigation";
import { TopicDetailPage } from "@/components/TopicDetailPage";
import { PRODUCTS } from "@/lib/site-content";

export function generateStaticParams() {
  return PRODUCTS.filter((p) => p.slug !== "ai-sales-assistant").map((p) => ({
    "product-slug": p.slug,
  }));
}

export default async function ProductSlugPage({
  params,
}: {
  params: Promise<{ "product-slug": string }>;
}) {
  const { "product-slug": slug } = await params;
  const entry = PRODUCTS.find((p) => p.slug === slug);
  if (!entry) notFound();

  return <TopicDetailPage entry={entry} backHref="/products" backLabel="All Products" />;
}
