import { NextResponse } from "next/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type WorkspaceContext = {
  userId: string;
  email: string;
  workspaceId: string;
  role: "owner" | "admin" | "sales" | "support" | "analyst";
};

export async function requireWorkspaceContext(
  allowedRoles?: WorkspaceContext["role"][]
): Promise<
  | { ok: true; ctx: WorkspaceContext; supabase: Awaited<ReturnType<typeof createSupabaseServerClient>> }
  | { ok: false; response: NextResponse }
> {
  if (!hasSupabasePublicEnv()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "Supabase belum dikonfigurasi. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (atau ANON_KEY) di Environment Variables Vercel, lalu daftar/login di /register.",
        },
        { status: 503 }
      ),
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Unauthorized — Silakan login atau daftar akun terlebih dahulu di /login." },
        { status: 401 }
      ),
    };
  }

  const { data: membership, error: memberError } = await supabase
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  if (memberError || !membership) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Workspace membership not found. Complete onboarding first." },
        { status: 403 }
      ),
    };
  }

  const role = membership.role as WorkspaceContext["role"];
  if (allowedRoles && !allowedRoles.includes(role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden for your role" }, { status: 403 }),
    };
  }

  return {
    ok: true,
    supabase,
    ctx: {
      userId: user.id,
      email: user.email ?? "",
      workspaceId: membership.workspace_id,
      role,
    },
  };
}
