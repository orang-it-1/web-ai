import { notFound } from "next/navigation";
import { TopicDetailPage } from "@/components/TopicDetailPage";
import { SOLUTIONS } from "@/lib/site-content";

export function generateStaticParams() {
  return SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = SOLUTIONS.find((s) => s.slug === slug);
  if (!entry) notFound();

  return <TopicDetailPage entry={entry} backHref="/solutions" backLabel="All Solutions" />;
}
