"use client";

import { useEffect, useState } from "react";

type LeadItem = {
  id: string;
  status: "new" | "interested" | "hot_lead" | "follow_up" | "won" | "lost";
  score: number;
  score_reasons: string[];
  contacts: {
    id: string;
    name: string | null;
    phone_e164: string;
  } | null;
};

const STAGES: LeadItem["status"][] = ["new", "interested", "hot_lead", "follow_up", "won", "lost"];

export default function LeadsPage() {
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/leads")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.leads) setLeads(d.leads);
      })
      .catch(() => {});
  }, []);

  async function updateStage(leadId: string, status: LeadItem["status"]) {
    setFeedback(null);
    const res = await fetch("/api/v1/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, status }),
    });
    if (!res.ok) {
      setFeedback("Gagal mengubah stage lead.");
      return;
    }
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Leads &amp; Sales Pipeline</h1>
        <p className="text-sm text-slate-600">
          Skor lead dihitung otomatis dari sinyal percakapan (0–100) beserta alasan transparannya.
        </p>
      </div>

      {feedback && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2 text-xs text-red-700">
          {feedback}
        </div>
      )}

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">WhatsApp</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Alasan</th>
              <th className="px-4 py-3">Pipeline Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">
                  Belum ada leads di database workspace ini. Leads otomatis dibuat saat chat masuk.
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id}>
                  <td className="px-4 py-3 font-medium">{lead.contacts?.name ?? "Customer"}</td>
                  <td className="px-4 py-3 font-mono text-xs">{lead.contacts?.phone_e164 ?? "—"}</td>
                  <td className="px-4 py-3 font-bold text-growthGreen">{lead.score}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {(lead.score_reasons ?? []).join(", ") || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={lead.status}
                      onChange={(e) => updateStage(lead.id, e.target.value as LeadItem["status"])}
                      className="rounded-md border border-slate-300 px-2 py-1 text-xs bg-white uppercase font-semibold"
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
