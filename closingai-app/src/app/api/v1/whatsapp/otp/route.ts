import { NextResponse } from "next/server";
import { z } from "zod";
import { decryptSecret } from "@/lib/crypto";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";
import {
  registerWhatsAppPhoneWithPin,
  requestWhatsAppOtp,
  verifyWhatsAppOtp,
} from "@/modules/whatsapp/meta-client";

const otpActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("request_code"),
    accountId: z.string().uuid(),
    codeMethod: z.enum(["SMS", "VOICE"]).default("SMS"),
    language: z.string().default("id"),
  }),
  z.object({
    action: z.literal("verify_code"),
    accountId: z.string().uuid(),
    code: z.string().regex(/^\d{6}$/, "Kode OTP harus 6 digit angka"),
  }),
  z.object({
    action: z.literal("register_pin"),
    accountId: z.string().uuid(),
    pin: z.string().regex(/^\d{6}$/, "PIN 2FA harus 6 digit angka"),
  }),
]);

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const masterKey = process.env.ENCRYPTION_MASTER_KEY;
  if (!masterKey) {
    return NextResponse.json(
      { error: "ENCRYPTION_MASTER_KEY belum diatur di Vercel." },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = otpActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Input OTP / PIN tidak valid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data: account } = await auth.supabase
    .from("whatsapp_accounts")
    .select("id, phone_number_id, access_token_encrypted")
    .eq("id", parsed.data.accountId)
    .eq("workspace_id", auth.ctx.workspaceId)
    .single();

  if (!account) {
    return NextResponse.json({ error: "Akun WhatsApp tidak ditemukan." }, { status: 404 });
  }

  try {
    const token = decryptSecret(account.access_token_encrypted, masterKey);
    const data = parsed.data;

    if (data.action === "request_code") {
      await requestWhatsAppOtp({
        phoneNumberId: account.phone_number_id,
        accessToken: token,
        codeMethod: data.codeMethod,
        language: data.language,
      });
      return NextResponse.json({
        ok: true,
        message: `OTP dikirim via ${data.codeMethod} oleh Meta.`,
      });
    }

    if (data.action === "verify_code") {
      await verifyWhatsAppOtp({
        phoneNumberId: account.phone_number_id,
        accessToken: token,
        code: data.code,
      });
      return NextResponse.json({
        ok: true,
        message: "Kode OTP berhasil diverifikasi. Lanjut masukkan PIN 6-digit untuk registrasi.",
      });
    }

    await registerWhatsAppPhoneWithPin({
      phoneNumberId: account.phone_number_id,
      accessToken: token,
      pin: data.pin,
    });

    await auth.supabase
      .from("whatsapp_accounts")
      .update({ status: "connected", webhook_verified_at: new Date().toISOString() })
      .eq("id", account.id)
      .eq("workspace_id", auth.ctx.workspaceId);

    return NextResponse.json({
      ok: true,
      message: "Nomor WhatsApp terdaftar dengan PIN 2FA dan siap menerima chat.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Proses OTP/PIN Meta gagal" },
      { status: 502 }
    );
  }
}
