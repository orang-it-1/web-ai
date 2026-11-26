import { notFound } from "next/navigation";
import { TopicDetailPage } from "@/components/TopicDetailPage";
import { SERVICES } from "@/lib/site-content";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = SERVICES.find((s) => s.slug === slug);
  if (!entry) notFound();

  return <TopicDetailPage entry={entry} backHref="/services" backLabel="All Services" />;
}
