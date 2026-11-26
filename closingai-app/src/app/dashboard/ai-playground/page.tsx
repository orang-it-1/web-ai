"use client";

import Link from "next/link";
import { useState } from "react";
import { Bot, CheckCircle2, Cpu, ShieldAlert, Sparkles, Wrench } from "lucide-react";

type PlaygroundResult = {
  replyText: string;
  intent: string;
  confidence: number;
  handoffTriggered: boolean;
  toolsUsed: string[];
  modelUsed: string;
  updatedLeadScore: {
    score: number;
    temperature: string;
    reasons: string[];
  };
  sandboxMode?: boolean;
};

const QUICK_PROMPTS = [
  "Kak, ada serum yang cocok buat kulit sensitif? Harganya berapa?",
  "Glow Serum 30ml masih ready stok berapa?",
  "Aku mau checkout 1 botol, kirim cara pembayarannya ya.",
  "Paketku kemarin bocor, mau komplain ke admin langsung!",
];

export default function AIPlaygroundPage() {
  const [message, setMessage] = useState(QUICK_PROMPTS[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlaygroundResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleTest(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/ai/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal menjalankan AI Playground");
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  const confidencePct = result ? Math.round(result.confidence * 100) : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-mintHighlight text-growthGreen flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </span>
          AI Testing Playground
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Uji kecerdasan AI membaca katalog produk, aturan toko, dan deteksi lead sebelum live di
          WhatsApp.
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => setMessage(q)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition ${
              message === q
                ? "bg-emeraldDeep text-mintHighlight border-emeraldDeep"
                : "bg-white text-slate-600 border-slate-200 hover:border-growthGreen/50"
            }`}
          >
            {q.length > 48 ? `${q.slice(0, 48)}…` : q}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleTest}
        className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            Simulasi Pesan Customer
          </label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-growthGreen focus:outline-none"
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Semua pesan customer diperlakukan sebagai data (anti-prompt-injection).
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-growthGreen px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 shadow-sm transition"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? "Memproses..." : "Test AI Response"}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 flex flex-wrap items-center justify-between gap-3">
          <span>{error}</span>
          {error.toLowerCase().includes("onboarding") && (
            <Link
              href="/onboarding"
              className="rounded-lg bg-emeraldDeep px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Buat Workspace Sekarang →
            </Link>
          )}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {result.sandboxMode && (
            <div className="rounded-xl bg-mintHighlight/60 border border-growthGreen/30 px-4 py-2.5 text-xs text-emeraldDeep">
              <strong>Mode Demo Sandbox:</strong> Menggunakan katalog contoh GlowSkin (hubungkan
              Supabase di Vercel untuk memakai katalog toko Anda sendiri).
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-5">
            {/* Chat Output */}
            <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200/90 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Simulasi Balasan WhatsApp
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-growthGreen">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Generated
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="rounded-2xl rounded-tl-sm bg-slate-100 p-3.5 max-w-[85%] text-emeraldDeep">
                  {message}
                </div>
                <div className="rounded-2xl rounded-tr-sm bg-emeraldDeep text-white p-4 max-w-[88%] ml-auto whitespace-pre-wrap leading-relaxed shadow-sm">
                  {result.replyText}
                </div>
              </div>
            </div>

            {/* Diagnostics Inspector */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-sm space-y-4 text-xs">
              <h2 className="font-bold text-sm text-emeraldDeep">AI Diagnostics</h2>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Confidence</span>
                  <span className="font-bold text-emeraldDeep">{confidencePct}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-growthGreen rounded-full"
                    style={{ width: `${confidencePct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" /> Model
                  </span>
                  <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded">
                    {result.modelUsed}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Intent</span>
                  <span className="font-semibold text-emeraldDeep">{result.intent}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Human Handoff
                  </span>
                  <span
                    className={`font-bold ${
                      result.handoffTriggered ? "text-amber-600" : "text-growthGreen"
                    }`}
                  >
                    {result.handoffTriggered ? "TRIGGERED" : "NOT NEEDED"}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-slate-500 flex items-center gap-1 mb-1.5">
                  <Wrench className="w-3.5 h-3.5" /> Tools Dipanggil
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {result.toolsUsed.length > 0 ? (
                    result.toolsUsed.map((t, i) => (
                      <span
                        key={`${t}-${i}`}
                        className="font-mono text-[11px] bg-mintHighlight/70 text-growthGreen px-2 py-0.5 rounded-md font-semibold"
                      >
                        {t}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400">none</span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-slate-500 mb-1">Lead Score Preview</p>
                <p className="text-lg font-bold text-growthGreen">
                  {result.updatedLeadScore.score}/100{" "}
                  <span className="text-xs uppercase text-slate-500 font-semibold">
                    ({result.updatedLeadScore.temperature})
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
