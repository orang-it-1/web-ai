import { NextResponse } from "next/server";
import { inngest } from "@/inngest/client";
import { verifyMetaWebhookSignature } from "@/lib/crypto";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

// Meta Webhook Verification Challenge
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (
    mode === "subscribe" &&
    token &&
    token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN
  ) {
    return new Response(challenge ?? "", { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

// Meta Incoming Message Webhook (Fast 200 OK + Signature Check + Idempotency + Inngest Dispatch)
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-hub-signature-256");
  const appSecret = process.env.WHATSAPP_APP_SECRET;

  if (!appSecret || !verifyMetaWebhookSignature(rawBody, signature, appSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody);
    const entry = payload?.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const phoneNumberId: string | undefined = change?.metadata?.phone_number_id;
    const incomingMsg = change?.messages?.[0];

    if (!phoneNumberId || !incomingMsg?.id) {
      // Status updates or non-message events acknowledged immediately.
      return NextResponse.json({ received: true });
    }

    const supabase = createSupabaseServiceClient();

    // Idempotency check on webhook_events
    const { error: dedupError } = await supabase.from("webhook_events").insert({
      provider: "meta_whatsapp",
      external_event_id: incomingMsg.id,
      payload,
      status: "received",
    });

    if (dedupError) {
      // Duplicate webhook delivery from Meta -> acknowledge cleanly without re-processing.
      return NextResponse.json({ received: true, duplicate: true });
    }

    const { data: waAccount } = await supabase
      .from("whatsapp_accounts")
      .select("id, workspace_id")
      .eq("phone_number_id", phoneNumberId)
      .maybeSingle();

    if (!waAccount) {
      return NextResponse.json({ received: true, ignored: "unknown_phone_number_id" });
    }

    const fromPhone = `+${String(incomingMsg.from).replace(/^\+/, "")}`;
    const contactName = change?.contacts?.[0]?.profile?.name ?? fromPhone;
    const messageBody = incomingMsg.text?.body ?? `[${incomingMsg.type ?? "media"}]`;

    const { data: contact } = await supabase
      .from("contacts")
      .upsert(
        {
          workspace_id: waAccount.workspace_id,
          phone_e164: fromPhone,
          name: contactName,
          last_interaction_at: new Date().toISOString(),
        },
        { onConflict: "workspace_id,phone_e164" }
      )
      .select("id")
      .single();

    if (!contact) {
      return NextResponse.json({ error: "Failed to upsert contact" }, { status: 500 });
    }

    // Ensure lead record exists for this contact
    await supabase.from("leads").upsert(
      {
        workspace_id: waAccount.workspace_id,
        contact_id: contact.id,
      },
      { onConflict: "workspace_id,contact_id", ignoreDuplicates: true }
    );

    const { data: conversation } = await supabase
      .from("conversations")
      .upsert(
        {
          workspace_id: waAccount.workspace_id,
          contact_id: contact.id,
          whatsapp_account_id: waAccount.id,
          last_message_at: new Date().toISOString(),
          last_customer_message_at: new Date().toISOString(),
        },
        { onConflict: "workspace_id,contact_id" }
      )
      .select("id")
      .single();

    if (conversation) {
      await supabase.from("messages").insert({
        workspace_id: waAccount.workspace_id,
        conversation_id: conversation.id,
        external_message_id: incomingMsg.id,
        direction: "inbound",
        sender_type: "customer",
        message_type: incomingMsg.type === "text" ? "text" : "image",
        body: messageBody,
        delivery_status: "delivered",
      });

      await inngest.send({
        name: "whatsapp/message.received",
        data: {
          workspaceId: waAccount.workspace_id,
          conversationId: conversation.id,
          contactPhone: incomingMsg.from,
          whatsappAccountId: waAccount.id,
          messageBody,
        },
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[META_WEBHOOK_ERROR]", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
