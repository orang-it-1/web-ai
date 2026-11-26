export type TopicEntry = {
  slug: string;
  section: string;
  title: string;
  subtitle: string;
  overview: string;
  highlights: string[];
  deliverables: string[];
};

export const SOLUTIONS: TopicEntry[] = [
  {
    slug: "technology-ai",
    section: "Solutions",
    title: "Technology & AI Solutions",
    subtitle: "Practical AI systems and reliable software architecture engineered for business scale.",
    overview:
      "We help organizations move beyond AI demos into production systems—combining official messaging APIs, structured database tool calling, and strict tenant security.",
    highlights: [
      "Deterministic AI grounded in live database records",
      "Official Meta WhatsApp Cloud API & webhook resilience",
      "Multi-tenant SaaS engineering with Row Level Security",
    ],
    deliverables: [
      "System architecture blueprint",
      "Production AI orchestration pipeline",
      "Security, monitoring, and usage controls",
    ],
  },
  {
    slug: "business-consulting",
    section: "Solutions",
    title: "Business Consulting",
    subtitle: "Aligning sales operations, customer service workflows, and unit economics before building.",
    overview:
      "Technology succeeds when paired with clear commercial processes. We audit your sales funnel, response bottlenecks, and conversion tracking to prioritize high-ROI automation.",
    highlights: [
      "Sales & customer inquiry workflow mapping",
      "Lead qualification criteria and pipeline governance",
      "Unit economics & SaaS monetization modeling",
    ],
    deliverables: [
      "Operational bottleneck assessment",
      "Prioritized P0/P1 implementation roadmap",
      "KPI & conversion funnel definitions",
    ],
  },
  {
    slug: "digital-transformation",
    section: "Solutions",
    title: "Digital Transformation",
    subtitle: "Phased modernization from manual spreadsheets and chats to integrated digital platforms.",
    overview:
      "We guide growing companies through structured digital adoption—replacing fragmented manual processes with centralized CRM, automated workflows, and measurable analytics.",
    highlights: [
      "Phased rollout without disrupting daily operations",
      "Unified customer database and order attribution",
      "UU PDP-aligned personal data governance",
    ],
    deliverables: [
      "Transformation roadmap & migration plan",
      "Integrated web & CRM platform",
      "Team onboarding and SOP documentation",
    ],
  },
];

export const SERVICES: TopicEntry[] = [
  {
    slug: "software-development",
    section: "Services",
    title: "Software Development",
    subtitle: "Full-stack Next.js, TypeScript, and PostgreSQL applications built as clean modular monoliths.",
    overview:
      "We engineer production web platforms, multi-tenant SaaS applications, and internal operational tools designed for maintainability and security.",
    highlights: [
      "Type-safe Next.js & TypeScript architecture",
      "PostgreSQL schema design with Row Level Security",
      "Automated unit, security, and end-to-end tests",
    ],
    deliverables: ["Production codebase", "Database migrations", "CI/CD deployment setup"],
  },
  {
    slug: "ai-development",
    section: "Services",
    title: "AI Development",
    subtitle: "Custom AI assistants with tool calling, knowledge retrieval, and anti-hallucination guardrails.",
    overview:
      "We build domain-specific AI agents using official LLM providers (OpenAI and Google Gemini) with cost routing, confidence thresholds, and human handoff.",
    highlights: [
      "Authorized database tool calling for prices & stock",
      "pgvector RAG knowledge bases for policies & FAQs",
      "Prompt-injection defense & human escalation flows",
    ],
    deliverables: ["AI orchestrator module", "Evaluation playground", "Token cost tracking"],
  },
  {
    slug: "business-automation",
    section: "Services",
    title: "Business Automation",
    subtitle: "Event-driven workflows, scheduled follow-ups, and reliable background job execution.",
    overview:
      "Eliminate repetitive manual tasks across sales, support, and billing using serverless event queues with automatic retries and opt-out compliance.",
    highlights: [
      "Idempotent webhook ingestion & queue workers",
      "Lead scoring & hot-lead team notifications",
      "Compliance-safe follow-up stop conditions",
    ],
    deliverables: ["Event pipeline (Inngest)", "Automation rules", "Execution audit logs"],
  },
  {
    slug: "system-integration",
    section: "Services",
    title: "System Integration",
    subtitle: "Connecting official Meta WhatsApp Cloud API, Midtrans payments, and enterprise backends.",
    overview:
      "We integrate external APIs securely with cryptographic signature verification, encrypted credential storage, and idempotent event handling.",
    highlights: [
      "Meta WhatsApp Business Cloud API integration",
      "Midtrans payment checkout & webhook reconciliation",
      "AES-256-GCM secret encryption & key hygiene",
    ],
    deliverables: ["Verified API connectors", "Webhook handlers", "Failure alerting"],
  },
  {
    slug: "business-consulting",
    section: "Services",
    title: "Business Consulting",
    subtitle: "Commercial strategy, SaaS packaging, and customer acquisition funnel optimization.",
    overview:
      "Practical advisory for founders and SMEs looking to increase conversion speed, structure CRM pipelines, and launch recurring-revenue software products.",
    highlights: [
      "ICP & niche positioning strategy",
      "Subscription pricing & margin modeling",
      "Activation & retention metric design",
    ],
    deliverables: ["Go-to-market blueprint", "Pricing matrix", "Funnel KPI framework"],
  },
  {
    slug: "technology-consulting",
    section: "Services",
    title: "Technology Consulting",
    subtitle: "Architecture reviews, build-vs-buy decisions, and security readiness audits.",
    overview:
      "Independent technical leadership to help your team avoid over-engineering, choose durable stacks, and enforce multi-tenant data protection.",
    highlights: [
      "Architecture & database design reviews",
      "Cloud cost & LLM token optimization",
      "UU PDP & application security readiness",
    ],
    deliverables: ["Architecture audit report", "Tech stack recommendation", "Security checklist"],
  },
];

export const INDUSTRIES: TopicEntry[] = [
  {
    slug: "retail-ecommerce",
    section: "Industries",
    title: "Retail & E-Commerce",
    subtitle: "Automate product inquiries, variant stock checks, and order follow-ups via WhatsApp.",
    overview:
      "Online retailers handling dozens to hundreds of daily chats lose sales when replies are delayed. Our systems answer accurately from live catalog data and flag checkout-ready buyers.",
    highlights: [
      "Instant SKU, variant, and pricing lookup",
      "Cart & checkout intent detection",
      "Order attribution across AI and human agents",
    ],
    deliverables: ["Catalog sync", "AI Inbox workflow", "Conversion analytics"],
  },
  {
    slug: "beauty-skincare",
    section: "Industries",
    title: "Beauty & Skincare",
    subtitle: "Consultative product recommendations with strict guardrails against unsupported medical claims.",
    overview:
      "Skincare buyers frequently ask about skin-type suitability, usage steps, and sizes before ordering. ClosingAI delivers helpful, brand-safe responses 24/7.",
    highlights: [
      "Consultative tone tailored to beauty brands",
      "Strict medical-claim & hallucination restrictions",
      "Automatic escalation for skin sensitivity complaints",
    ],
    deliverables: ["Skincare knowledge setup", "Variant catalog", "Human handoff rules"],
  },
  {
    slug: "professional-services",
    section: "Industries",
    title: "Professional Services",
    subtitle: "Qualify client inquiries, route high-priority leads, and streamline consultation booking.",
    overview:
      "Agencies, clinics, and B2B firms rely on timely, trustworthy communication. We structure inquiry intake, lead scoring, and calendar/CRM handoffs cleanly.",
    highlights: [
      "Structured intake & lead qualification",
      "Team assignment & internal notes",
      "Audit-logged client communications",
    ],
    deliverables: ["Consultation intake flow", "CRM pipeline", "Team permission controls"],
  },
  {
    slug: "small-medium-business",
    section: "Industries",
    title: "Small & Medium Business (UMKM)",
    subtitle: "Your digital sales team without adding heavy customer service headcount.",
    overview:
      "Built for growing Indonesian SMEs receiving 20–500 WhatsApp chats daily—affordable, quick to set up, and controllable from any mobile or desktop browser.",
    highlights: [
      "7-day onboarding & AI Playground testing",
      "Predictable IDR subscription tiers",
      "One-click Human Takeover at any moment",
    ],
    deliverables: ["Workspace setup", "Product & FAQ onboarding", "Official WhatsApp connection"],
  },
];

export const PRODUCTS: TopicEntry[] = [
  {
    slug: "ai-sales-assistant",
    section: "Products",
    title: "ClosingAI — AI Sales Assistant",
    subtitle: "Turn conversations into customers via official WhatsApp Business automation and CRM.",
    overview:
      "ClosingAI is PT Nafdi Global Teknologi's flagship SaaS platform. It combines an AI Sales Assistant, structured Product Catalog, Knowledge Base, Lead Scoring, and 3-column Live Inbox.",
    highlights: [
      "Real-time price & stock answers directly from PostgreSQL",
      "Transparent lead scoring (0–100) with clear intent reasons",
      "Instant Human Takeover & Copilot review modes",
    ],
    deliverables: ["Multi-tenant web app", "Meta Cloud API integration", "Midtrans IDR billing"],
  },
  {
    slug: "whatsapp-crm",
    section: "Products",
    title: "ClosingAI WhatsApp CRM",
    subtitle: "Centralized contact profiles, lead pipelines, and conversation attribution.",
    overview:
      "Keep every customer interaction, tag, internal note, and order history organized inside an isolated workspace with role-based access control.",
    highlights: [
      "6-stage lead pipeline from New to Won/Lost",
      "Team roles: Owner, Admin, Sales, Support, Analyst",
      "Opt-out tracking and UU PDP data governance",
    ],
    deliverables: ["Contacts database", "Pipeline board", "Order revenue attribution"],
  },
];
