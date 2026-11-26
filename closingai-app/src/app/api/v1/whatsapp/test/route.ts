import { NextResponse } from "next/server";
import { z } from "zod";
import { decryptSecret } from "@/lib/crypto";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";
import { sendWhatsAppTextMessage } from "@/modules/whatsapp/meta-client";

const testWaSchema = z.object({
  accountId: z.string().uuid(),
  recipientPhone: z.string().regex(/^\+?[1-9]\d{7,14}$/, "Masukkan nomor tujuan format 628xxx"),
  message: z.string().min(1).max(500).default("Halo! Ini pesan uji coba dari ClosingAI."),
});

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const masterKey = process.env.ENCRYPTION_MASTER_KEY;
  if (!masterKey) {
    return NextResponse.json(
      { error: "ENCRYPTION_MASTER_KEY belum diatur di server." },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = testWaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Nomor tujuan atau pesan tidak valid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data: account } = await auth.supabase
    .from("whatsapp_accounts")
    .select("phone_number_id, access_token_encrypted")
    .eq("id", parsed.data.accountId)
    .eq("workspace_id", auth.ctx.workspaceId)
    .single();

  if (!account) {
    return NextResponse.json({ error: "WhatsApp account not found" }, { status: 404 });
  }

  try {
    const token = decryptSecret(account.access_token_encrypted, masterKey);
    const result = await sendWhatsAppTextMessage({
      phoneNumberId: account.phone_number_id,
      accessToken: token,
      recipientPhone: parsed.data.recipientPhone.replace(/^\+/, ""),
      text: parsed.data.message,
    });

    return NextResponse.json({ ok: true, metaMessageId: result.messages?.[0]?.id ?? null });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengirim pesan test ke Meta API" },
      { status: 502 }
    );
  }
}
