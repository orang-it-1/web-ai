import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const contactSchema = z.object({
  name: z.string().min(1).max(120),
  phone_e164: z.string().regex(/^\+[1-9]\d{6,14}$/, "Format nomor harus E.164, contoh +628123456789"),
  email: z.string().email().optional().nullable(),
  tags: z.array(z.string().max(40)).optional().default([]),
  notes: z.string().max(1000).optional().nullable(),
});

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("contacts")
    .select("id, name, phone_e164, email, source, tags, notes, opt_out_at, last_interaction_at")
    .eq("workspace_id", auth.ctx.workspaceId)
    .order("last_interaction_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ contacts: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin", "sales", "support"]);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid contact payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("contacts")
    .upsert(
      {
        workspace_id: auth.ctx.workspaceId,
        ...parsed.data,
      },
      { onConflict: "workspace_id,phone_e164" }
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ contact: data }, { status: 201 });
}
