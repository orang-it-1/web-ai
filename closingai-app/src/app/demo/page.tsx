"use client";

import Link from "next/link";
import { useState } from "react";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";
import { calculateLeadScore, type LeadSignal } from "@/modules/crm-leads/scoring";

const SAMPLE_PRESETS = [
  {
    label: "Tanya Harga & Stok",
    customer: "Kak, Glow Serum 30ml ready? Harganya berapa?",
    ai: "Halo Kak! Glow Serum 30ml ready (stok 24 pcs) dengan harga Rp129.000. Cocok untuk kulit sensitif ya kak. Mau sekalian saya bantu order?",
    signals: ["product_inquiry", "price_inquiry", "stock_inquiry"] as LeadSignal[],
    source: "DB Produk: Glow Serum 30ml (SKU GS-30)",
  },
  {
    label: "Minta Checkout",
    customer: "Oke kak aku mau beli 1 botol, kirim cara pembayarannya ya.",
    ai: "Siap Kak! Total untuk 1x Glow Serum 30ml adalah Rp129.000 (belum termasuk ongkir). Boleh info nama penerima, alamat lengkap, dan metode bayar yang diinginkan (Transfer/QRIS)?",
    signals: ["order_instructions", "checkout_request"] as LeadSignal[],
    source: "Knowledge Base: Payment & Checkout SOP",
  },
  {
    label: "Komplain / Minta Admin",
    customer: "Paket aku kemarin bocor kak, mau bicara sama admin langsung!",
    ai: "Mohon maaf atas ketidaknyamanannya ya Kak 🙏 Keluhan ini langsung saya teruskan ke admin kami agar segera dibantu proses penanganannya. Mohon ditunggu sebentar ya.",
    signals: ["greeting"] as LeadSignal[],
    source: "Human Handoff Triggered (Complaint)",
  },
];

export default function PublicDemoPage() {
  const [selected, setSelected] = useState(0);
  const active = SAMPLE_PRESETS[selected];
  const score = calculateLeadScore(0, [], active.signals);

  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 space-y-8 w-full">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold">Simulasi Interaktif ClosingAI</h1>
          <p className="mt-2 text-sm text-slate-600">
            Pilih skenario percakapan WhatsApp di bawah untuk melihat bagaimana AI merespons dan
            menilai skor lead secara real-time.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {SAMPLE_PRESETS.map((preset, idx) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setSelected(idx)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                selected === idx
                  ? "bg-emeraldDeep text-mintHighlight"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="space-y-3 text-sm">
            <div className="rounded-xl bg-slate-100 p-4 max-w-[85%]">
              <p className="text-[11px] font-bold uppercase text-slate-500 mb-1">Customer</p>
              <p>{active.customer}</p>
            </div>
            <div className="rounded-xl bg-emeraldDeep text-white p-4 max-w-[85%] ml-auto">
              <p className="text-[11px] font-bold uppercase text-mintHighlight mb-1">
                ClosingAI Assistant
              </p>
              <p>{active.ai}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap justify-between gap-3 text-xs">
            <span className="text-slate-600">Sumber Data: <strong>{active.source}</strong></span>
            <span className="font-bold text-growthGreen">
              Lead Score: {score.score}/100 ({score.temperature.toUpperCase()})
            </span>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/dashboard/inbox"
            className="inline-block rounded-xl bg-growthGreen px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Coba Dashboard Workspace Lengkap →
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
