-- ClosingAI + PT Nafdi Global Teknologi
-- Phase 0: Initial Multi-Tenant PostgreSQL Schema & Row Level Security (Supabase ap-southeast-1)

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 2. Shared Utility Triggers
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 3. Identity & Multi-Tenant Workspaces
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT NOT NULL,
  avatar_url TEXT,
  is_superadmin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  business_category TEXT NOT NULL DEFAULT 'skincare',
  description TEXT,
  country TEXT NOT NULL DEFAULT 'ID',
  currency TEXT NOT NULL DEFAULT 'IDR',
  timezone TEXT NOT NULL DEFAULT 'Asia/Jakarta',
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.workspace_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'sales', 'support', 'analyst')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, user_id)
);

CREATE TABLE public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'sales', 'support', 'analyst')),
  token_hash TEXT NOT NULL UNIQUE,
  invited_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. RLS Helper Functions
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members
    WHERE workspace_id = ws_id
      AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.has_workspace_role(ws_id UUID, allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members
    WHERE workspace_id = ws_id
      AND user_id = auth.uid()
      AND role = ANY(allowed_roles)
  );
$$;

-- 5. CRM: Contacts & Leads
CREATE TABLE public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name TEXT,
  phone_e164 TEXT NOT NULL,
  email TEXT,
  source TEXT NOT NULL DEFAULT 'whatsapp',
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  opt_out_at TIMESTAMPTZ,
  first_contact_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_interaction_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, phone_e164)
);

CREATE TABLE public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'interested', 'hot_lead', 'follow_up', 'won', 'lost')),
  score INTEGER NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  score_reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  estimated_value_idr BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, contact_id)
);

CREATE TABLE public.lead_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  delta_score INTEGER NOT NULL DEFAULT 0,
  reason TEXT,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('ai', 'human', 'system')),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Product Catalog (Structured Ground-Truth Data)
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  category TEXT,
  description TEXT,
  price_idr BIGINT NOT NULL CHECK (price_idr >= 0),
  discount_price_idr BIGINT CHECK (discount_price_idr IS NULL OR discount_price_idr >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  benefits TEXT,
  usage_instructions TEXT,
  faq_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  price_idr BIGINT NOT NULL CHECK (price_idr >= 0),
  discount_price_idr BIGINT CHECK (discount_price_idr IS NULL OR discount_price_idr >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. WhatsApp Accounts & Live Messaging
CREATE TABLE public.whatsapp_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  waba_id TEXT NOT NULL,
  phone_number_id TEXT NOT NULL UNIQUE,
  display_phone_number TEXT NOT NULL,
  access_token_encrypted TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'connected', 'disconnected', 'error')),
  webhook_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  whatsapp_account_id UUID REFERENCES public.whatsapp_accounts(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'medium', 'high')),
  ai_mode TEXT NOT NULL DEFAULT 'auto' CHECK (ai_mode IN ('auto', 'copilot', 'manual')),
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  unread_count INTEGER NOT NULL DEFAULT 0 CHECK (unread_count >= 0),
  summary TEXT,
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_customer_message_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, contact_id)
);

CREATE TABLE public.ai_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  model TEXT NOT NULL,
  intent TEXT,
  confidence NUMERIC(4,3) CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  prompt_tokens INTEGER NOT NULL DEFAULT 0,
  completion_tokens INTEGER NOT NULL DEFAULT 0,
  estimated_cost_usd NUMERIC(10,6) NOT NULL DEFAULT 0,
  latency_ms INTEGER,
  handoff_triggered BOOLEAN NOT NULL DEFAULT FALSE,
  tool_calls_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  external_message_id TEXT,
  direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  sender_type TEXT NOT NULL CHECK (sender_type IN ('customer', 'ai', 'human', 'system')),
  sender_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'document', 'audio', 'template')),
  body TEXT,
  media_storage_path TEXT,
  media_mime_type TEXT,
  delivery_status TEXT NOT NULL DEFAULT 'sent' CHECK (delivery_status IN ('queued', 'sent', 'delivered', 'read', 'failed')),
  ai_run_id UUID REFERENCES public.ai_runs(id) ON DELETE SET NULL,
  is_internal_note BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_messages_workspace_external_id
  ON public.messages (workspace_id, external_message_id)
  WHERE external_message_id IS NOT NULL;

-- 8. AI Settings & Knowledge Base (RAG)
CREATE TABLE public.ai_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL UNIQUE REFERENCES public.workspaces(id) ON DELETE CASCADE,
  ai_name TEXT NOT NULL DEFAULT 'Asisten Toko',
  greeting TEXT NOT NULL DEFAULT 'Halo Kak! Ada yang bisa aku bantu hari ini?',
  tone TEXT NOT NULL DEFAULT 'friendly' CHECK (tone IN ('friendly', 'professional', 'casual', 'persuasive', 'premium', 'soft_selling')),
  language TEXT NOT NULL DEFAULT 'id' CHECK (language IN ('id', 'en', 'mixed', 'auto')),
  response_style TEXT NOT NULL DEFAULT 'balanced' CHECK (response_style IN ('short', 'balanced', 'detailed')),
  selling_style TEXT NOT NULL DEFAULT 'consultative' CHECK (selling_style IN ('soft_selling', 'consultative', 'direct')),
  default_mode TEXT NOT NULL DEFAULT 'auto' CHECK (default_mode IN ('auto', 'copilot', 'manual')),
  confidence_threshold NUMERIC(4,3) NOT NULL DEFAULT 0.750,
  operating_hours JSONB NOT NULL DEFAULT '{"enabled": false}'::jsonb,
  restrictions_json JSONB NOT NULL DEFAULT '["never_invent_prices","never_invent_stock","never_promise_unauthorized_discounts","never_make_medical_claims"]'::jsonb,
  custom_instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.knowledge_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('products', 'shipping', 'payment', 'returns', 'store', 'faq', 'promotions', 'policies')),
  title TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('text', 'pdf', 'faq')),
  content TEXT,
  file_storage_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'indexed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.knowledge_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  source_id UUID NOT NULL REFERENCES public.knowledge_sources(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  embedding VECTOR(1536),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Orders & Attribution
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE RESTRICT,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  order_number TEXT NOT NULL,
  subtotal_idr BIGINT NOT NULL DEFAULT 0,
  discount_idr BIGINT NOT NULL DEFAULT 0,
  shipping_fee_idr BIGINT NOT NULL DEFAULT 0,
  total_idr BIGINT NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  order_status TEXT NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending', 'awaiting_payment', 'paid', 'processing', 'shipped', 'completed', 'cancelled', 'refunded')),
  attribution_source TEXT NOT NULL DEFAULT 'direct' CHECK (attribution_source IN ('ai_assisted', 'human_assisted', 'follow_up', 'direct')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, order_number)
);

CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name_snapshot TEXT NOT NULL,
  unit_price_idr BIGINT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total_idr BIGINT NOT NULL
);

-- 10. SaaS Plans, Subscriptions & Usage Tracking
CREATE TABLE public.plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price_monthly_idr BIGINT NOT NULL,
  ai_replies_limit INTEGER NOT NULL,
  whatsapp_channels_limit INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  features_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL UNIQUE REFERENCES public.workspaces(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL REFERENCES public.plans(id),
  status TEXT NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'past_due', 'cancelled', 'expired')),
  trial_ends_at TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  current_period_end TIMESTAMPTZ NOT NULL,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  metric_type TEXT NOT NULL CHECK (metric_type IN ('ai_reply', 'ai_playground', 'wa_message_in', 'wa_message_out')),
  quantity INTEGER NOT NULL DEFAULT 1,
  period_month TEXT NOT NULL, -- format: YYYY-MM
  reference_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.payment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'midtrans',
  external_order_id TEXT NOT NULL UNIQUE,
  amount_idr BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'settlement', 'expire', 'cancel', 'deny', 'refund')),
  raw_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. Platform Security, Webhooks & Audit Logs
CREATE TABLE public.webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL CHECK (provider IN ('meta_whatsapp', 'midtrans')),
  external_event_id TEXT NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processed', 'failed', 'ignored')),
  error_message TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (provider, external_event_id)
);

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. Performance Indexes
CREATE INDEX idx_workspace_members_user ON public.workspace_members (user_id);
CREATE INDEX idx_contacts_workspace_last_interaction ON public.contacts (workspace_id, last_interaction_at DESC);
CREATE INDEX idx_leads_workspace_status ON public.leads (workspace_id, status);
CREATE INDEX idx_products_workspace_active ON public.products (workspace_id, is_active);
CREATE INDEX idx_conversations_workspace_last_msg ON public.conversations (workspace_id, last_message_at DESC);
CREATE INDEX idx_messages_conversation_created ON public.messages (conversation_id, created_at ASC);
CREATE INDEX idx_usage_logs_workspace_month ON public.usage_logs (workspace_id, period_month, metric_type);
CREATE INDEX idx_knowledge_chunks_workspace ON public.knowledge_chunks (workspace_id);

-- 13. Updated-At Triggers
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_workspaces_updated BEFORE UPDATE ON public.workspaces FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_contacts_updated BEFORE UPDATE ON public.contacts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_leads_updated BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_products_updated BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_variants_updated BEFORE UPDATE ON public.product_variants FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_wa_accounts_updated BEFORE UPDATE ON public.whatsapp_accounts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_conversations_updated BEFORE UPDATE ON public.conversations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_ai_settings_updated BEFORE UPDATE ON public.ai_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_knowledge_sources_updated BEFORE UPDATE ON public.knowledge_sources FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_orders_updated BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_subscriptions_updated BEFORE UPDATE ON public.subscriptions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_payment_events_updated BEFORE UPDATE ON public.payment_events FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 14. Enable Row Level Security (RLS) on ALL Tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 15. RLS Policies
-- Profiles: users read/update only their own profile
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (id = auth.uid());

-- Workspaces: members can view; authenticated users can create; owners/admins update
CREATE POLICY "workspaces_select_member" ON public.workspaces FOR SELECT USING (public.is_workspace_member(id));
CREATE POLICY "workspaces_insert_auth" ON public.workspaces FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "workspaces_update_admin" ON public.workspaces FOR UPDATE USING (public.has_workspace_role(id, ARRAY['owner', 'admin']));

-- Workspace Members
CREATE POLICY "members_select_member" ON public.workspace_members FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "members_manage_admin" ON public.workspace_members FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- Invitations
CREATE POLICY "invitations_manage_admin" ON public.invitations FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- Standard Tenant Policies (Member Read, Operational Write)
CREATE POLICY "contacts_member_select" ON public.contacts FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "contacts_ops_write" ON public.contacts FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'sales', 'support']));

CREATE POLICY "leads_member_select" ON public.leads FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "leads_ops_write" ON public.leads FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'sales']));

CREATE POLICY "lead_events_member_select" ON public.lead_events FOR SELECT USING (public.is_workspace_member(workspace_id));

CREATE POLICY "products_member_select" ON public.products FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "products_admin_write" ON public.products FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY "variants_member_select" ON public.product_variants FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "variants_admin_write" ON public.product_variants FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- WhatsApp Accounts: strictly admin/owner only (contains encrypted token)
CREATE POLICY "wa_accounts_admin_all" ON public.whatsapp_accounts FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY "conversations_member_select" ON public.conversations FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "conversations_ops_write" ON public.conversations FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'sales', 'support']));

CREATE POLICY "messages_member_select" ON public.messages FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "messages_ops_insert" ON public.messages FOR INSERT WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'sales', 'support']));

CREATE POLICY "ai_settings_member_select" ON public.ai_settings FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "ai_settings_admin_write" ON public.ai_settings FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY "knowledge_sources_member_select" ON public.knowledge_sources FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "knowledge_sources_admin_write" ON public.knowledge_sources FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY "knowledge_chunks_member_select" ON public.knowledge_chunks FOR SELECT USING (public.is_workspace_member(workspace_id));

CREATE POLICY "ai_runs_member_select" ON public.ai_runs FOR SELECT USING (public.is_workspace_member(workspace_id));

CREATE POLICY "orders_member_select" ON public.orders FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "orders_ops_write" ON public.orders FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'sales']));

CREATE POLICY "order_items_member_select" ON public.order_items FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "order_items_ops_write" ON public.order_items FOR ALL USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin', 'sales']));

-- Plans: readable by anyone
CREATE POLICY "plans_public_select" ON public.plans FOR SELECT USING (is_active = TRUE);

-- Subscriptions, Usage, Payments, Audit: readable by workspace members/admins; written by server service_role
CREATE POLICY "subscriptions_member_select" ON public.subscriptions FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "usage_logs_member_select" ON public.usage_logs FOR SELECT USING (public.is_workspace_member(workspace_id));
CREATE POLICY "payment_events_admin_select" ON public.payment_events FOR SELECT USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));
CREATE POLICY "audit_logs_admin_select" ON public.audit_logs FOR SELECT USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

-- 16. Seed Initial Plans
INSERT INTO public.plans (id, name, price_monthly_idr, ai_replies_limit, whatsapp_channels_limit, features_json)
VALUES
  ('trial', 'Free Trial (7 Days)', 0, 100, 1, '["AI Playground","1 WhatsApp Channel","100 AI Replies"]'::jsonb),
  ('starter', 'Starter', 99000, 500, 1, '["1 WhatsApp Channel","500 AI Replies/mo","Product Knowledge","Basic Inbox & Leads"]'::jsonb),
  ('pro', 'Pro', 249000, 2500, 1, '["1 WhatsApp Channel","2,500 AI Replies/mo","Smart Lead Scoring","Follow-up Tasks","Analytics"]'::jsonb),
  ('business', 'Business', 499000, 10000, 3, '["3 WhatsApp Channels","10,000 AI Replies/mo","Team Inbox","Advanced Analytics"]'::jsonb)
ON CONFLICT (id) DO NOTHING;
