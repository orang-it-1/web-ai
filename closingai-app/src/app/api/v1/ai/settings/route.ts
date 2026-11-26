import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const aiSettingsSchema = z.object({
  ai_name: z.string().min(2).max(80),
  greeting: z.string().min(2).max(500),
  tone: z.enum(["friendly", "professional", "casual", "persuasive", "premium", "soft_selling"]),
  language: z.enum(["id", "en", "mixed", "auto"]),
  response_style: z.enum(["short", "balanced", "detailed"]),
  selling_style: z.enum(["soft_selling", "consultative", "direct"]),
  default_mode: z.enum(["auto", "copilot", "manual"]),
  custom_instructions: z.string().max(2000).optional().nullable(),
});

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("ai_settings")
    .select("*")
    .eq("workspace_id", auth.ctx.workspaceId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ settings: data });
}

export async function PATCH(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = aiSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid AI settings", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("ai_settings")
    .update(parsed.data)
    .eq("workspace_id", auth.ctx.workspaceId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ settings: data });
}
