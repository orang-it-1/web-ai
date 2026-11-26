"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Circle,
  Flame,
  Inbox,
  MessageCircle,
  MessageSquare,
  Package,
  TrendingUp,
} from "lucide-react";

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
    { label: "Hubungkan WhatsApp Cloud API resmi", done: waConnected, href: "/dashboard/whatsapp" },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const progressPct = Math.round((doneCount / steps.length) * 100);

  const kpis = [
    {
      label: "Total Conversations",
      value: String(metrics?.funnel.conversations ?? 0),
      hint: "Percakapan masuk & aktif",
      icon: MessageSquare,
    },
    {
      label: "Hot Leads (Score ≥75)",
      value: String(metrics?.funnel.hotLeads ?? 0),
      hint: `Dari ${metrics?.funnel.leads ?? 0} total leads`,
      icon: Flame,
    },
    {
      label: "AI Replies Sent",
      value: String(metrics?.aiRepliesCount ?? 0),
      hint: "Tercatat real-time",
      icon: Bot,
    },
    {
      label: "Paid Revenue",
      value: `Rp${(metrics?.paidRevenueIdr ?? 0).toLocaleString("id-ID")}`,
      hint: `${metrics?.funnel.orders ?? 0} order tercatat`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-7">
      {/* Executive Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emeraldDeep via-[#12261e] to-[#163829] text-white p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div>
          <span className="inline-block rounded-full bg-mintHighlight/15 text-mintHighlight px-3 py-1 text-[11px] font-semibold">
            ClosingAI Operations Overview
          </span>
          <h1 className="mt-3 text-2xl md:text-3xl font-bold tracking-tight">
            Ringkasan Penjualan &amp; Asisten AI
          </h1>
          <p className="mt-1.5 text-sm text-emerald-100/80 max-w-xl">
            Pantau percakapan WhatsApp, hot leads siap checkout, dan kesiapan katalog toko dalam
            satu layar.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/dashboard/whatsapp"
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition"
          >
            <MessageCircle className="w-4 h-4 text-mintHighlight" />
            Sambung WhatsApp
          </Link>
          <Link
            href="/dashboard/inbox"
            className="inline-flex items-center gap-2 rounded-xl bg-mintHighlight px-4 py-2.5 text-xs font-bold text-emeraldDeep hover:bg-emerald-200 transition"
          >
            Buka Live Inbox
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
              <span className="h-8 w-8 rounded-lg bg-mintHighlight/60 text-growthGreen flex items-center justify-center">
                <kpi.icon className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-emeraldDeep">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500">{kpi.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Onboarding Progress */}
        <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg">Setup Progress</h2>
              <p className="text-xs text-slate-500">
                Lengkapi seluruh langkah agar AI Sales Assistant bekerja maksimal.
              </p>
            </div>
            <span className="text-xs font-bold text-growthGreen bg-mintHighlight px-3 py-1 rounded-full">
              {progressPct}% ({doneCount}/{steps.length})
            </span>
          </div>

          <div className="mt-4 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-growthGreen rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <ul className="mt-5 divide-y divide-slate-100">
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
                  <Link
                    href={step.href}
                    className="text-xs font-semibold text-growthGreen hover:underline shrink-0"
                  >
                    Lengkapi →
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Quick Actions */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm space-y-4">
          <h2 className="font-bold text-lg">Aksi Cepat</h2>
          <div className="space-y-2.5">
            {[
              {
                href: "/dashboard/products",
                title: "Kelola Katalog Produk",
                sub: `${productCount} produk tersimpan`,
                icon: Package,
              },
              {
                href: "/dashboard/ai-playground",
                title: "Uji Coba AI Playground",
                sub: "Tes respons sebelum live",
                icon: Bot,
              },
              {
                href: "/dashboard/whatsapp",
                title: "WhatsApp, OTP & QR",
                sub: waConnected ? "Nomor terhubung" : "Belum terhubung",
                icon: MessageCircle,
              },
              {
                href: "/dashboard/inbox",
                title: "Pantau AI Inbox",
                sub: "Auto Reply & Takeover",
                icon: Inbox,
              },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 p-3.5 hover:border-growthGreen/40 hover:bg-mintHighlight/20 transition"
              >
                <span className="h-9 w-9 rounded-lg bg-emeraldDeep text-mintHighlight flex items-center justify-center shrink-0">
                  <action.icon className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-emeraldDeep truncate">{action.title}</p>
                  <p className="text-xs text-slate-500 truncate">{action.sub}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
