import { NextResponse } from "next/server";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { verifyMidtransSignature } from "@/modules/billing-usage/midtrans";

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const serverKey = process.env.MIDTRANS_SERVER_KEY;

    if (!serverKey) {
      return NextResponse.json({ error: "Midtrans not configured" }, { status: 500 });
    }

    const orderId = String(payload.order_id ?? "");
    const statusCode = String(payload.status_code ?? "");
    const grossAmount = String(payload.gross_amount ?? "");
    const signatureKey = String(payload.signature_key ?? "");

    if (
      !orderId ||
      !verifyMidtransSignature({ orderId, statusCode, grossAmount, signatureKey, serverKey })
    ) {
      return NextResponse.json({ error: "Invalid Midtrans signature" }, { status: 401 });
    }

    const supabase = createSupabaseServiceClient();
    const transactionStatus = String(payload.transaction_status ?? "pending");

    const { error: dedupErr } = await supabase.from("webhook_events").insert({
      provider: "midtrans",
      external_event_id: `${orderId}:${transactionStatus}`,
      payload,
      status: "received",
    });

    if (dedupErr) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    const { data: paymentEvent } = await supabase
      .from("payment_events")
      .select("id, workspace_id")
      .eq("external_order_id", orderId)
      .maybeSingle();

    if (paymentEvent) {
      const normalized =
        transactionStatus === "capture" || transactionStatus === "settlement"
          ? "settlement"
          : transactionStatus === "expire"
            ? "expire"
            : transactionStatus === "cancel"
              ? "cancel"
              : transactionStatus === "deny"
                ? "deny"
                : "pending";

      await supabase
        .from("payment_events")
        .update({ status: normalized, raw_payload: payload })
        .eq("id", paymentEvent.id);

      if (normalized === "settlement") {
        const nextPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
        await supabase
          .from("subscriptions")
          .update({ status: "active", current_period_end: nextPeriodEnd })
          .eq("workspace_id", paymentEvent.workspace_id);
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid Midtrans webhook" }, { status: 400 });
  }
}
