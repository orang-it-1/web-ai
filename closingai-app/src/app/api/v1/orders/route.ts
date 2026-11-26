import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const createOrderSchema = z.object({
  contactId: z.string().uuid(),
  totalIdr: z.number().int().min(0),
  attributionSource: z
    .enum(["ai_assisted", "human_assisted", "follow_up", "direct"])
    .default("ai_assisted"),
  paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]).default("pending"),
});

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("orders")
    .select("id, order_number, total_idr, payment_status, order_status, attribution_source, created_at, contacts(name, phone_e164)")
    .eq("workspace_id", auth.ctx.workspaceId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin", "sales"]);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order payload" }, { status: 400 });
  }

  const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
  const { data, error } = await auth.supabase
    .from("orders")
    .insert({
      workspace_id: auth.ctx.workspaceId,
      contact_id: parsed.data.contactId,
      order_number: orderNumber,
      subtotal_idr: parsed.data.totalIdr,
      total_idr: parsed.data.totalIdr,
      payment_status: parsed.data.paymentStatus,
      order_status: parsed.data.paymentStatus === "paid" ? "paid" : "awaiting_payment",
      attribution_source: parsed.data.attributionSource,
      created_by: auth.ctx.userId,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ order: data }, { status: 201 });
}
