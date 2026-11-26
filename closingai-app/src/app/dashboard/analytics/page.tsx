"use client";

import { useEffect, useState } from "react";

type AnalyticsResponse = {
  funnel: {
    conversations: number;
    leads: number;
    hotLeads: number;
    orders: number;
  };
  aiRepliesCount: number;
  paidRevenueIdr: number;
};

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);

  useEffect(() => {
    fetch("/api/v1/analytics")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.funnel) setData(d);
      })
      .catch(() => {});
  }, []);

  const funnel = data?.funnel ?? { conversations: 0, leads: 0, hotLeads: 0, orders: 0 };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sales &amp; AI Analytics</h1>
        <p className="text-sm text-slate-600">
          Metrik konversi aktual dari database workspace Anda.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Conversations</p>
          <p className="mt-2 text-2xl font-bold">{funnel.conversations}</p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Total Leads</p>
          <p className="mt-2 text-2xl font-bold">{funnel.leads}</p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Hot Leads (≥75)</p>
          <p className="mt-2 text-2xl font-bold text-growthGreen">{funnel.hotLeads}</p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <p className="text-xs text-slate-500">Paid Revenue</p>
          <p className="mt-2 text-2xl font-bold">
            Rp{(data?.paidRevenueIdr ?? 0).toLocaleString("id-ID")}
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-slate-200 p-6">
        <h2 className="font-bold text-base">Conversion Funnel</h2>
        <div className="mt-4 space-y-3 text-sm">
          {[
            { label: "Total Percakapan", count: funnel.conversations },
            { label: "Leads Terbentuk", count: funnel.leads },
            { label: "Hot Leads", count: funnel.hotLeads },
            { label: "Orders Tercatat", count: funnel.orders },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-slate-600">{row.label}</span>
              <span className="font-bold">{row.count}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Total AI replies terkirim: {data?.aiRepliesCount ?? 0}
        </p>
      </div>
    </div>
  );
}
