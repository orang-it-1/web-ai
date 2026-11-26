-- Phase 0 (Part 2): Auth Profile Trigger, Atomic Workspace Onboarding RPC, and Vector Search RPC

-- 1. Automatically create profile when a user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.email, ''),
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Atomic Workspace Creation (prevents RLS chicken-and-egg on initial owner membership)
CREATE OR REPLACE FUNCTION public.create_workspace_with_owner(
  p_name TEXT,
  p_slug TEXT,
  p_business_category TEXT DEFAULT 'skincare',
  p_description TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_workspace_id UUID;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to create workspace';
  END IF;

  -- Backfill profile safely if user registered before trigger was installed.
  INSERT INTO public.profiles (id, full_name, email)
  SELECT
    au.id,
    COALESCE(au.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(au.email, '')
  FROM auth.users au
  WHERE au.id = v_user_id
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.workspaces (name, slug, business_category, description, created_by)
  VALUES (trim(p_name), lower(trim(p_slug)), p_business_category, p_description, v_user_id)
  RETURNING id INTO v_workspace_id;

  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (v_workspace_id, v_user_id, 'owner');

  INSERT INTO public.ai_settings (workspace_id, ai_name)
  VALUES (v_workspace_id, trim(p_name) || ' Assistant');

  INSERT INTO public.subscriptions (workspace_id, plan_id, status, trial_ends_at, current_period_end)
  VALUES (v_workspace_id, 'trial', 'trialing', NOW() + INTERVAL '7 days', NOW() + INTERVAL '7 days');

  INSERT INTO public.audit_logs (workspace_id, actor_user_id, action, target_type, target_id)
  VALUES (v_workspace_id, v_user_id, 'workspace.created', 'workspace', v_workspace_id::TEXT);

  RETURN v_workspace_id;
END;
$$;

-- 3. Scoped Knowledge Base Vector Search (strictly filtered by workspace_id)
CREATE OR REPLACE FUNCTION public.match_knowledge_chunks(
  p_workspace_id UUID,
  p_query_embedding VECTOR(1536),
  p_match_count INTEGER DEFAULT 5
)
RETURNS TABLE (
  id UUID,
  source_id UUID,
  content TEXT,
  metadata JSONB,
  similarity FLOAT
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    kc.id,
    kc.source_id,
    kc.content,
    kc.metadata,
    1 - (kc.embedding <=> p_query_embedding) AS similarity
  FROM public.knowledge_chunks kc
  WHERE kc.workspace_id = p_workspace_id
    AND kc.embedding IS NOT NULL
  ORDER BY kc.embedding <=> p_query_embedding
  LIMIT GREATEST(1, LEAST(p_match_count, 20));
$$;
