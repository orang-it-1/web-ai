import { inngest } from "@/inngest/client";
import { decryptSecret } from "@/lib/crypto";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { runAISalesAssistant } from "@/modules/ai-engine/orchestrator";
import { sendWhatsAppTextMessage } from "@/modules/whatsapp/meta-client";

type WhatsAppInboundEvent = {
  data: {
    workspaceId: string;
    conversationId: string;
    contactPhone: string;
    whatsappAccountId: string;
    messageBody: string;
  };
};

export const processWhatsAppMessage = inngest.createFunction(
  { id: "process-whatsapp-message", retries: 3 },
  { event: "whatsapp/message.received" },
  async ({ event }: { event: WhatsAppInboundEvent }) => {
    const supabase = createSupabaseServiceClient();
    const { workspaceId, conversationId, contactPhone, whatsappAccountId, messageBody } = event.data;

    // 1. Check conversation AI mode (never auto-reply if human took over).
    const { data: convo } = await supabase
      .from("conversations")
      .select("id, ai_mode, contact_id")
      .eq("id", conversationId)
      .eq("workspace_id", workspaceId)
      .single();

    if (!convo || convo.ai_mode === "manual") {
      return { skipped: true, reason: "manual_mode_or_missing" };
    }

    // 2. Enforce monthly AI reply quota from subscription plan.
    const periodMonth = new Date().toISOString().slice(0, 7);
    const [{ data: sub }, { count: usedReplies }] = await Promise.all([
      supabase
        .from("subscriptions")
        .select("status, plans(ai_replies_limit)")
        .eq("workspace_id", workspaceId)
        .maybeSingle(),
      supabase
        .from("usage_logs")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", workspaceId)
        .eq("period_month", periodMonth)
        .eq("metric_type", "ai_reply"),
    ]);

    const limit = (sub?.plans as unknown as { ai_replies_limit?: number } | null)?.ai_replies_limit ?? 100;
    if ((usedReplies ?? 0) >= limit) {
      return { skipped: true, reason: "monthly_ai_quota_reached" };
    }

    // 3. Load recent chat history & current lead score.
    const [{ data: recentMsgs }, { data: lead }] = await Promise.all([
      supabase
        .from("messages")
        .select("direction, body")
        .eq("conversation_id", conversationId)
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false })
        .limit(8),
      supabase
        .from("leads")
        .select("id, score, score_reasons, status")
        .eq("workspace_id", workspaceId)
        .eq("contact_id", convo.contact_id)
        .maybeSingle(),
    ]);

    const history = (recentMsgs ?? [])
      .reverse()
      .filter((m) => Boolean(m.body))
      .map((m) => ({
        role: m.direction === "inbound" ? ("user" as const) : ("assistant" as const),
        content: m.body as string,
      }));

    const aiResult = await runAISalesAssistant({
      supabase,
      workspaceId,
      conversationId,
      customerMessage: messageBody,
      recentHistory: history,
      currentLeadScore: lead?.score ?? 0,
      existingLeadReasons: Array.isArray(lead?.score_reasons) ? (lead.score_reasons as string[]) : [],
      isPlayground: false,
    });

    // 4. Update Lead Score & trigger human handoff if requested by AI guardrails.
    if (lead) {
      const nextStatus =
        aiResult.updatedLeadScore.temperature === "hot" && lead.status === "new"
          ? "hot_lead"
          : lead.status;
      await supabase
        .from("leads")
        .update({
          score: aiResult.updatedLeadScore.score,
          score_reasons: aiResult.updatedLeadScore.reasons,
          status: nextStatus,
        })
        .eq("id", lead.id);
    }

    if (aiResult.handoffTriggered) {
      await supabase
        .from("conversations")
        .update({ ai_mode: "manual", priority: "high" })
        .eq("id", conversationId);
    }

    // 5. Only auto-send if conversation is in auto mode and no critical handoff stopped it.
    if (convo.ai_mode === "auto") {
      const { data: waAccount } = await supabase
        .from("whatsapp_accounts")
        .select("phone_number_id, access_token_encrypted")
        .eq("id", whatsappAccountId)
        .eq("workspace_id", workspaceId)
        .single();

      if (waAccount && process.env.ENCRYPTION_MASTER_KEY) {
        const token = decryptSecret(
          waAccount.access_token_encrypted,
          process.env.ENCRYPTION_MASTER_KEY
        );
        const sent = await sendWhatsAppTextMessage({
          phoneNumberId: waAccount.phone_number_id,
          accessToken: token,
          recipientPhone: contactPhone,
          text: aiResult.replyText,
        });

        await supabase.from("messages").insert({
          workspace_id: workspaceId,
          conversation_id: conversationId,
          external_message_id: sent.messages?.[0]?.id ?? null,
          direction: "outbound",
          sender_type: "ai",
          message_type: "text",
          body: aiResult.replyText,
          delivery_status: "sent",
        });
      }
    }

    return { ok: true, mode: convo.ai_mode, handoff: aiResult.handoffTriggered };
  }
);
