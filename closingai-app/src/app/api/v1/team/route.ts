import { NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("workspace_members")
    .select("id, role, created_at, profiles(id, full_name, email)")
    .eq("workspace_id", auth.ctx.workspaceId)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ members: data ?? [] });
}
