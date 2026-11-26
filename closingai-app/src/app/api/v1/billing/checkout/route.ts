import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const checkoutSchema = z.object({
  planId: z.enum(["starter", "pro", "business"]),
});

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const periodMonth = new Date().toISOString().slice(0, 7);
  const [{ data: subscription }, { data: plans }, { count: aiRepliesUsed }] = await Promise.all([
    auth.supabase
      .from("subscriptions")
      .select("*, plans(*)")
      .eq("workspace_id", auth.ctx.workspaceId)
      .maybeSingle(),
    auth.supabase.from("plans").select("*").eq("is_active", true).order("price_monthly_idr"),
    auth.supabase
      .from("usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", auth.ctx.workspaceId)
      .eq("period_month", periodMonth)
      .eq("metric_type", "ai_reply"),
  ]);

  return NextResponse.json({
    subscription,
    plans: plans ?? [],
    usage: { periodMonth, aiRepliesUsed: aiRepliesUsed ?? 0 },
  });
}

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan selection" }, { status: 400 });
  }

  const { data: plan } = await auth.supabase
    .from("plans")
    .select("*")
    .eq("id", parsed.data.planId)
    .single();

  if (!plan) {
    return NextResponse.json({ error: "Plan not found" }, { status: 404 });
  }

  const orderId = `CAI-${auth.ctx.workspaceId.slice(0, 8)}-${Date.now()}`;
  const serviceClient = createSupabaseServiceClient();

  await serviceClient.from("payment_events").insert({
    workspace_id: auth.ctx.workspaceId,
    provider: "midtrans",
    external_order_id: orderId,
    amount_idr: plan.price_monthly_idr,
    status: "pending",
  });

  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    return NextResponse.json(
      {
        orderId,
        amountIdr: plan.price_monthly_idr,
        snapToken: null,
        message: "Midtrans sandbox order recorded. Configure MIDTRANS_SERVER_KEY to generate Snap token.",
      },
      { status: 201 }
    );
  }

  const baseUrl =
    process.env.MIDTRANS_IS_PRODUCTION === "true"
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";

  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");
  const snapRes = await fetch(baseUrl, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authHeader}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: orderId,
        gross_amount: plan.price_monthly_idr,
      },
      item_details: [
        {
          id: plan.id,
          price: plan.price_monthly_idr,
          quantity: 1,
          name: `ClosingAI ${plan.name} (1 Bulan)`,
        },
      ],
      customer_details: {
        email: auth.ctx.email,
      },
    }),
  });

  const snapData = await snapRes.json().catch(() => ({}));
  if (!snapRes.ok) {
    return NextResponse.json({ error: "Failed to create Midtrans Snap token", details: snapData }, { status: 502 });
  }

  return NextResponse.json({
    orderId,
    snapToken: snapData.token,
    redirectUrl: snapData.redirect_url,
  });
}
