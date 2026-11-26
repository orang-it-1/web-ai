import { TopicIndexPage } from "@/components/TopicIndexPage";
import { SOLUTIONS } from "@/lib/site-content";

export default function SolutionsPage() {
  return (
    <TopicIndexPage
      eyebrow="Solutions"
      title="Technology, AI & Business Solutions"
      description="Structured solutions engineered to modernize operations, automate customer communication, and drive measurable commercial efficiency."
      basePath="/solutions"
      entries={SOLUTIONS}
    />
  );
}
