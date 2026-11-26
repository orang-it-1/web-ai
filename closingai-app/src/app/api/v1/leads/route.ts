import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const updateLeadSchema = z.object({
  leadId: z.string().uuid(),
  status: z.enum(["new", "interested", "hot_lead", "follow_up", "won", "lost"]),
});

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("leads")
    .select(
      "id, status, score, score_reasons, estimated_value_idr, updated_at, contacts(id, name, phone_e164, tags)"
    )
    .eq("workspace_id", auth.ctx.workspaceId)
    .order("score", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ leads: data ?? [] });
}

export async function PATCH(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin", "sales"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = updateLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid lead update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { data, error } = await auth.supabase
      .from("leads")
      .update({ status: parsed.data.status })
      .eq("id", parsed.data.leadId)
      .eq("workspace_id", auth.ctx.workspaceId)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json({ error: error?.message ?? "Lead not found" }, { status: 404 });
    }

    await auth.supabase.from("lead_events").insert({
      workspace_id: auth.ctx.workspaceId,
      lead_id: data.id,
      event_type: "status_changed",
      delta_score: 0,
      reason: `Status diubah ke ${parsed.data.status}`,
      actor_type: "human",
      actor_id: auth.ctx.userId,
    });

    return NextResponse.json({ lead: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
