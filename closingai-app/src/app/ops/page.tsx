import { redirect } from "next/navigation";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function InternalOpsPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const allowlist = (process.env.INTERNAL_OPS_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (!user || !user.email || !allowlist.includes(user.email.toLowerCase())) {
    redirect("/login");
  }

  const service = createSupabaseServiceClient();
  const { data: profile } = await service
    .from("profiles")
    .select("is_superadmin")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_superadmin) {
    redirect("/dashboard");
  }

  // Record every internal ops view in audit_logs for compliance.
  await service.from("audit_logs").insert({
    actor_user_id: user.id,
    action: "internal_ops.viewed",
    target_type: "platform",
  });

  const [{ count: workspaceCount }, { count: webhookFailures }, { data: recentWebhooks }] =
    await Promise.all([
      service.from("workspaces").select("id", { count: "exact", head: true }),
      service
        .from("webhook_events")
        .select("id", { count: "exact", head: true })
        .eq("status", "failed"),
      service
        .from("webhook_events")
        .select("id, provider, external_event_id, status, created_at")
        .order("created_at", { ascending: false })
        .limit(15),
    ]);

  return (
    <div className="min-h-screen bg-softWhite p-8 text-emeraldDeep">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-growthGreen">
            PT Nafdi Global Teknologi · Internal Ops
          </span>
          <h1 className="text-2xl font-bold mt-1">Platform Operations Monitor</h1>
          <p className="text-xs text-slate-500">
            Akses ini diaudit. Isi chat pelanggan tidak ditampilkan tanpa tiket support resmi.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Total Workspaces</p>
            <p className="mt-2 text-3xl font-bold">{workspaceCount ?? 0}</p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500">Failed Webhooks</p>
            <p className="mt-2 text-3xl font-bold text-red-600">{webhookFailures ?? 0}</p>
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <h2 className="font-bold text-sm mb-3">Recent Webhook Events</h2>
          <div className="space-y-2 text-xs font-mono">
            {(recentWebhooks ?? []).map((w) => (
              <div key={w.id} className="flex justify-between border-b border-slate-100 pb-1.5">
                <span>
                  {w.provider} · {w.external_event_id}
                </span>
                <span>{w.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
