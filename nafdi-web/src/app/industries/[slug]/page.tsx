import { notFound } from "next/navigation";
import { TopicDetailPage } from "@/components/TopicDetailPage";
import { INDUSTRIES } from "@/lib/site-content";

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = INDUSTRIES.find((i) => i.slug === slug);
  if (!entry) notFound();

  return <TopicDetailPage entry={entry} backHref="/industries" backLabel="All Industries" />;
}
