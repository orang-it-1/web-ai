import { NextResponse } from "next/server";
import { z } from "zod";
import { runAISalesAssistant } from "@/modules/ai-engine/orchestrator";
import { requireWorkspaceContext } from "@/modules/auth-workspace/context";

const playgroundSchema = z.object({
  message: z.string().min(1).max(1500),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(1500),
      })
    )
    .max(10)
    .optional(),
});

export async function POST(req: Request) {
  const auth = await requireWorkspaceContext();
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const parsed = playgroundSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid playground input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await runAISalesAssistant({
      supabase: auth.supabase,
      workspaceId: auth.ctx.workspaceId,
      customerMessage: parsed.data.message,
      recentHistory: parsed.data.history,
      isPlayground: true,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI Playground failed" },
      { status: 500 }
    );
  }
}
