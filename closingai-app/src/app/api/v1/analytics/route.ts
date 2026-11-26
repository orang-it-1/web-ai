import { NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const wsId = auth.ctx.workspaceId;

  const [
    { count: totalConversations },
    { count: totalLeads },
    { count: hotLeads },
    { count: totalOrders },
    { count: aiRepliesCount },
    { data: paidOrders },
  ] = await Promise.all([
    auth.supabase.from("conversations").select("id", { count: "exact", head: true }).eq("workspace_id", wsId),
    auth.supabase.from("leads").select("id", { count: "exact", head: true }).eq("workspace_id", wsId),
    auth.supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", wsId)
      .gte("score", 75),
    auth.supabase.from("orders").select("id", { count: "exact", head: true }).eq("workspace_id", wsId),
    auth.supabase
      .from("usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", wsId)
      .eq("metric_type", "ai_reply"),
    auth.supabase
      .from("orders")
      .select("total_idr")
      .eq("workspace_id", wsId)
      .eq("payment_status", "paid"),
  ]);

  const paidRevenueIdr = (paidOrders ?? []).reduce(
    (sum: number, o: { total_idr?: number | null }) => sum + (o.total_idr ?? 0),
    0
  );

  return NextResponse.json({
    funnel: {
      conversations: totalConversations ?? 0,
      leads: totalLeads ?? 0,
      hotLeads: hotLeads ?? 0,
      orders: totalOrders ?? 0,
    },
    aiRepliesCount: aiRepliesCount ?? 0,
    paidRevenueIdr,
  });
}
