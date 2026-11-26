import { TopicIndexPage } from "@/components/TopicIndexPage";
import { INDUSTRIES } from "@/lib/site-content";

export default function IndustriesPage() {
  return (
    <TopicIndexPage
      eyebrow="Industries"
      title="Industries We Serve"
      description="Focused digital products and consulting blueprints tailored to fast-growing commerce and service sectors."
      basePath="/industries"
      entries={INDUSTRIES}
    />
  );
}
