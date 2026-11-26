"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

type OverviewMetrics = {
  funnel: {
    conversations: number;
    leads: number;
    hotLeads: number;
    orders: number;
  };
  aiRepliesCount: number;
  paidRevenueIdr: number;
};

export default function DashboardOverviewPage() {
  const [metrics, setMetrics] = useState<OverviewMetrics | null>(null);
  const [productCount, setProductCount] = useState(0);
  const [knowledgeCount, setKnowledgeCount] = useState(0);
  const [waConnected, setWaConnected] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/analytics").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/v1/products").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/v1/knowledge").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/v1/whatsapp/connect").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([analyticsData, productsData, kbData, waData]) => {
        if (analyticsData?.funnel) setMetrics(analyticsData);
        if (productsData?.products) setProductCount(productsData.products.length);
        if (kbData?.sources) setKnowledgeCount(kbData.sources.length);
        if (waData?.accounts?.length > 0) setWaConnected(true);
      })
      .catch(() => {});
  }, []);

  const steps = [
    { label: "Buat workspace toko", done: true, href: "/onboarding" },
    { label: "Tambahkan produk & harga ke katalog", done: productCount > 0, href: "/dashboard/products" },
    { label: "Isi FAQ & aturan toko di Knowledge Base", done: knowledgeCount > 0, href: "/dashboard/knowledge" },
    { label: "Uji balasan AI di AI Playground", done: (metrics?.aiRepliesCount ?? 0) > 0, href: "/dashboard/ai-playground" },
    { label: "Hubungkan WhatsApp Cloud API resmi", done: waConnected, href: "/dashboard/settings" },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-sm text-slate-600">
            Ringkasan performa AI Sales Assistant &amp; percakapan pelanggan.
          </p>
        </div>
        <Link
          href="/dashboard/inbox"
          className="inline-flex items-center justify-center rounded-lg bg-growthGreen px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 transition"
        >
          Buka AI Inbox →
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Total Conversations",
            value: String(metrics?.funnel.conversations ?? 0),
            hint: "Percakapan aktif & selesai",
          },
          {
            label: "Hot Leads (Score ≥75)",
            value: String(metrics?.funnel.hotLeads ?? 0),
            hint: `Dari ${metrics?.funnel.leads ?? 0} total leads`,
          },
          {
            label: "AI Replies Sent",
            value: String(metrics?.aiRepliesCount ?? 0),
            hint: "Tercatat di usage_logs",
          },
          {
            label: "Paid Revenue",
            value: `Rp${(metrics?.paidRevenueIdr ?? 0).toLocaleString("id-ID")}`,
            hint: `${metrics?.funnel.orders ?? 0} order tercatat`,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl bg-white border border-slate-200 p-5">
            <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-2xl font-bold text-emeraldDeep">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500">{kpi.hint}</p>
          </div>
        ))}
      </div>

      {/* Onboarding Checklist */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-lg">Onboarding Checklist</h2>
            <p className="text-xs text-slate-500">Selesaikan langkah ini sebelum aktivasi live.</p>
          </div>
          <span className="text-xs font-semibold text-growthGreen bg-mintHighlight px-2.5 py-1 rounded-full">
            {doneCount} / {steps.length} Selesai
          </span>
        </div>

        <ul className="mt-4 divide-y divide-slate-100">
          {steps.map((step) => (
            <li key={step.label} className="py-3 flex items-center justify-between gap-3 text-sm">
              <div className="flex items-center gap-3">
                {step.done ? (
                  <CheckCircle2 className="w-5 h-5 text-growthGreen shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                )}
                <span className={step.done ? "line-through text-slate-400" : "font-medium"}>
                  {step.label}
                </span>
              </div>
              {!step.done && (
                <Link href={step.href} className="text-xs font-semibold text-growthGreen hover:underline">
                  Lengkapi →
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
