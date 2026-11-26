import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("Multi-Tenant RLS Migration Safety Checks", () => {
  const migrationPath = path.resolve(
    __dirname,
    "../supabase/migrations/0001_initial_schema.sql"
  );
  const sql = fs.readFileSync(migrationPath, "utf8");

  const tenantTables = [
    "workspaces",
    "workspace_members",
    "invitations",
    "contacts",
    "leads",
    "lead_events",
    "products",
    "product_variants",
    "whatsapp_accounts",
    "conversations",
    "ai_runs",
    "messages",
    "ai_settings",
    "knowledge_sources",
    "knowledge_chunks",
    "orders",
    "order_items",
    "subscriptions",
    "usage_logs",
    "payment_events",
    "webhook_events",
    "audit_logs",
  ];

  it("enables Row Level Security on every tenant and security table", () => {
    for (const table of tenantTables) {
      expect(sql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`);
    }
  });

  it("defines workspace-scoped uniqueness on message external IDs for idempotency", () => {
    expect(sql).toContain("idx_messages_workspace_external_id");
    expect(sql).toContain("UNIQUE (provider, external_event_id)");
  });
});
