import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const productSchema = z.object({
  name: z.string().min(2).max(160),
  sku: z.string().max(64).optional().nullable(),
  category: z.string().max(80).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  price_idr: z.number().int().min(0),
  discount_price_idr: z.number().int().min(0).optional().nullable(),
  stock: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  benefits: z.string().max(1000).optional().nullable(),
  usage_instructions: z.string().max(1000).optional().nullable(),
});

export async function GET() {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("products")
    .select("id, name, sku, category, description, price_idr, discount_price_idr, stock, is_active, benefits, usage_instructions, created_at")
    .eq("workspace_id", auth.ctx.workspaceId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ products: data ?? [] });
}

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { data, error } = await auth.supabase
      .from("products")
      .insert({
        workspace_id: auth.ctx.workspaceId,
        ...parsed.data,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ product: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
