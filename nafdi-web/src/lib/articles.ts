export type InsightArticle = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  category: string;
  categorySlug: string;
  body: string[];
};

export const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    slug: "official-whatsapp-cloud-api-vs-unofficial-bots",
    title: "Why Businesses Should Only Use Official WhatsApp Cloud API",
    summary:
      "Understanding account safety, 24-hour customer service windows, webhook reliability, and why unofficial scrapers risk permanent bans.",
    date: "November 2026",
    category: "Architecture",
    categorySlug: "architecture",
    body: [
      "Many early WhatsApp automation tools rely on unofficial WhatsApp Web session scraping. While fast to prototype, unofficial methods violate Meta Terms of Service and expose businesses to sudden number bans.",
      "Official Meta WhatsApp Business Cloud API provides verified webhook signatures (X-Hub-Signature-256), clear delivery and read statuses, and structured template approvals.",
      "When building ClosingAI, PT Nafdi Global Teknologi enforces official Cloud API integration alongside strict opt-in and 24-hour customer service window rules.",
    ],
  },
  {
    slug: "preventing-ai-hallucinations-in-ecommerce-sales",
    title: "Preventing AI Price & Stock Hallucinations with Tool Calling",
    summary:
      "Why product catalogs belong in structured SQL queries while unstructured FAQs belong in vector search.",
    date: "November 2026",
    category: "AI Engineering",
    categorySlug: "ai-engineering",
    body: [
      "A common mistake in AI customer service systems is stuffing product prices and inventory into vector embeddings. Embeddings are designed for semantic similarity, not exact live numbers.",
      "In a production sales assistant, prices, promotional discounts, and stock counts must come from deterministic database tool calls executed at runtime.",
      "Vector retrieval (RAG) should be reserved for store policies, shipping guidelines, and long-form product usage FAQs.",
    ],
  },
  {
    slug: "designing-human-handoff-for-ai-sales-teams",
    title: "Designing Seamless Human Handoff in AI Sales Workflows",
    summary:
      "How confidence thresholds, complaint detection, and one-click takeover protect customer trust.",
    date: "November 2026",
    category: "Automation",
    categorySlug: "automation",
    body: [
      "Automation should accelerate sales without trapping frustrated customers in an endless bot loop.",
      "Every conversation in ClosingAI supports Auto Reply, Copilot, and Manual modes. Whenever an admin sends a reply or a customer requests human assistance, AI automation pauses immediately.",
      "Clear escalation rules for payment disputes, refunds, and low-confidence queries ensure brand safety at scale.",
    ],
  },
];

export const INSIGHT_CATEGORIES = [
  { slug: "architecture", label: "Architecture" },
  { slug: "ai-engineering", label: "AI Engineering" },
  { slug: "automation", label: "Automation" },
];
