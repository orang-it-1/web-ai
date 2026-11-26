import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const patchProductSchema = z.object({
  name: z.string().min(2).max(160).optional(),
  price_idr: z.number().int().min(0).optional(),
  stock: z.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patchProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product update" }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("products")
    .update(parsed.data)
    .eq("id", id)
    .eq("workspace_id", auth.ctx.workspaceId)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product: data });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireWorkspaceContext(["owner", "admin"]);
  if (!auth.ok) return auth.response;

  const { id } = await params;
  const { error } = await auth.supabase
    .from("products")
    .delete()
    .eq("id", id)
    .eq("workspace_id", auth.ctx.workspaceId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true });
}
