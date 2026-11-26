import { NextResponse } from "next/server";
import { z } from "zod";
import {
  runAISalesAssistant,
  runDemoPlaygroundAssistant,
} from "@/modules/ai-engine/orchestrator";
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

const sandboxHits = new Map<string, { count: number; resetAt: number }>();

function checkSandboxRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = sandboxHits.get(ip);
  if (!entry || entry.resetAt < now) {
    sandboxHits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 12) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = playgroundSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid playground input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const hasSupabase = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    if (!hasSupabase) {
      const ip = req.headers.get("x-forwarded-for") ?? "local";
      if (!checkSandboxRateLimit(ip)) {
        return NextResponse.json(
          { error: "Terlalu banyak percobaan demo dalam 1 menit. Tunggu sebentar." },
          { status: 429 }
        );
      }
      const demoResult = await runDemoPlaygroundAssistant(
        parsed.data.message,
        parsed.data.history
      );
      return NextResponse.json(demoResult);
    }

    const auth = await requireWorkspaceContext();
    if (!auth.ok) return auth.response;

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
