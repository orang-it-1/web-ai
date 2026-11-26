import { NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const { error } = await auth.supabase
    .from("knowledge_sources")
    .delete()
    .eq("id", id)
    .eq("workspace_id", auth.ctx.workspaceId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
