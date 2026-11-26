import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const knowledgeSchema = z.object({
  category: z.enum([
    "products",
    "shipping",
    "payment",
    "returns",
    "store",
    "faq",
    "promotions",
    "policies",
  ]),
  title: z.string().min(2).max(160),
  source_type: z.enum(["text", "pdf", "faq"]).default("faq"),
  content: z.string().min(5).max(10000),
});

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("knowledge_sources")
    .select("id, category, title, source_type, content, status, updated_at")
    .eq("workspace_id", auth.ctx.workspaceId)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ sources: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = knowledgeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid knowledge input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { data, error } = await auth.supabase
      .from("knowledge_sources")
      .insert({
        workspace_id: auth.ctx.workspaceId,
        ...parsed.data,
        status: "indexed",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Store text chunk immediately so keyword/context retrieval works even before vector embedding jobs.
    await auth.supabase.from("knowledge_chunks").insert({
      workspace_id: auth.ctx.workspaceId,
      source_id: data.id,
      content: `${parsed.data.title}\n${parsed.data.content}`,
      metadata: { category: parsed.data.category },
    });

    return NextResponse.json({ source: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
