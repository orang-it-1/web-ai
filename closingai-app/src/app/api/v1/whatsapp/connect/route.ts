import { NextResponse } from "next/server";
import { z } from "zod";
import { encryptSecret } from "@/lib/crypto";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const connectWaSchema = z.object({
  wabaId: z.string().min(4).max(64),
  phoneNumberId: z.string().min(4).max(64),
  displayPhoneNumber: z.string().min(6).max(32),
  accessToken: z.string().min(20),
});

export async function GET() {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("whatsapp_accounts")
    .select("id, waba_id, phone_number_id, display_phone_number, status, webhook_verified_at, updated_at")
    .eq("workspace_id", auth.ctx.workspaceId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ accounts: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const masterKey = process.env.ENCRYPTION_MASTER_KEY;
  if (!masterKey) {
    return NextResponse.json(
      { error: "Server ENCRYPTION_MASTER_KEY is not configured." },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = connectWaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid WhatsApp Cloud API config", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const encryptedToken = encryptSecret(parsed.data.accessToken, masterKey);

  const { data, error } = await auth.supabase
    .from("whatsapp_accounts")
    .upsert(
      {
        workspace_id: auth.ctx.workspaceId,
        waba_id: parsed.data.wabaId,
        phone_number_id: parsed.data.phoneNumberId,
        display_phone_number: parsed.data.displayPhoneNumber,
        access_token_encrypted: encryptedToken,
        status: "connected",
      },
      { onConflict: "phone_number_id" }
    )
    .select("id, waba_id, phone_number_id, display_phone_number, status")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await auth.supabase.from("audit_logs").insert({
    workspace_id: auth.ctx.workspaceId,
    actor_user_id: auth.ctx.userId,
    action: "whatsapp.connected",
    target_type: "whatsapp_account",
    target_id: data.id,
  });

  return NextResponse.json({ account: data }, { status: 201 });
}
