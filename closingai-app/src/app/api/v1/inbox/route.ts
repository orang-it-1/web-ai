import { NextResponse } from "next/server";
import { z } from "zod";
import { decryptSecret } from "@/lib/crypto";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";
import { sendWhatsAppTextMessage } from "@/modules/whatsapp/meta-client";

const sendMessageSchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().min(1).max(2000),
});

const patchConversationSchema = z.object({
  conversationId: z.string().uuid(),
  ai_mode: z.enum(["auto", "copilot", "manual"]).optional(),
  status: z.enum(["open", "resolved"]).optional(),
});

export async function GET(req: Request) {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(req.url);
  const conversationId = searchParams.get("conversationId");

  const { data: conversations, error } = await auth.supabase
    .from("conversations")
    .select(
      "id, status, priority, ai_mode, unread_count, last_message_at, contacts(id, name, phone_e164, leads(score, status, score_reasons))"
    )
    .eq("workspace_id", auth.ctx.workspaceId)
    .order("last_message_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let messages: unknown[] = [];
  if (conversationId) {
    const { data: msgs } = await auth.supabase
      .from("messages")
      .select("id, direction, sender_type, message_type, body, delivery_status, created_at")
      .eq("workspace_id", auth.ctx.workspaceId)
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(100);
    messages = msgs ?? [];
  }

  return NextResponse.json({ conversations: conversations ?? [], messages });
}

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin", "sales", "support"]);
  if (!auth.ok) return auth.response;

  try {
    const json = await req.json();
    const parsed = sendMessageSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid message payload" }, { status: 400 });
    }

    const { data: convo } = await auth.supabase
      .from("conversations")
      .select("id, whatsapp_account_id, contacts(phone_e164)")
      .eq("id", parsed.data.conversationId)
      .eq("workspace_id", auth.ctx.workspaceId)
      .single();

    if (!convo) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    // Human reply automatically enforces Human Takeover (ai_mode = manual).
    await auth.supabase
      .from("conversations")
      .update({ ai_mode: "manual", last_message_at: new Date().toISOString() })
      .eq("id", convo.id);

    let externalId: string | null = null;
    if (convo.whatsapp_account_id && process.env.ENCRYPTION_MASTER_KEY) {
      const { data: waAccount } = await auth.supabase
        .from("whatsapp_accounts")
        .select("phone_number_id, access_token_encrypted")
        .eq("id", convo.whatsapp_account_id)
        .eq("workspace_id", auth.ctx.workspaceId)
        .maybeSingle();

      const contactPhone = (convo.contacts as unknown as { phone_e164?: string } | null)?.phone_e164;
      if (waAccount && contactPhone) {
        const token = decryptSecret(
          waAccount.access_token_encrypted,
          process.env.ENCRYPTION_MASTER_KEY
        );
        const sent = await sendWhatsAppTextMessage({
          phoneNumberId: waAccount.phone_number_id,
          accessToken: token,
          recipientPhone: contactPhone.replace(/^\+/, ""),
          text: parsed.data.body,
        });
        externalId = sent.messages?.[0]?.id ?? null;
      }
    }

    const { data: msg, error } = await auth.supabase
      .from("messages")
      .insert({
        workspace_id: auth.ctx.workspaceId,
        conversation_id: convo.id,
        external_message_id: externalId,
        direction: "outbound",
        sender_type: "human",
        sender_user_id: auth.ctx.userId,
        message_type: "text",
        body: parsed.data.body,
        delivery_status: "sent",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: msg, aiMode: "manual" }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send reply" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin", "sales", "support"]);
  if (!auth.ok) return auth.response;

  const json = await req.json().catch(() => null);
  const parsed = patchConversationSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const updates: Record<string, string> = {};
  if (parsed.data.ai_mode) updates.ai_mode = parsed.data.ai_mode;
  if (parsed.data.status) updates.status = parsed.data.status;

  const { data, error } = await auth.supabase
    .from("conversations")
    .update(updates)
    .eq("id", parsed.data.conversationId)
    .eq("workspace_id", auth.ctx.workspaceId)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Not found" }, { status: 404 });
  }

  return NextResponse.json({ conversation: data });
}
