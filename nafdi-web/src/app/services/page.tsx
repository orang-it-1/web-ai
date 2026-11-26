import { TopicIndexPage } from "@/components/TopicIndexPage";
import { SERVICES } from "@/lib/site-content";

export default function ServicesPage() {
  return (
    <TopicIndexPage
      eyebrow="Services"
      title="Engineering & Advisory Services"
      description="End-to-end execution across software engineering, AI agent development, workflow automation, system integration, and strategic consulting."
      basePath="/services"
      entries={SERVICES}
    />
  );
}
