"use client";

import Link from "next/link";
import { useState } from "react";
import { Sparkles } from "lucide-react";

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

export default function AIPlaygroundPage() {
  const [message, setMessage] = useState("Kak, ada serum yang cocok buat kulit sensitif? Harganya berapa?");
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Testing Playground</h1>
        <p className="text-sm text-slate-600">
          Uji bagaimana AI membaca katalog produk &amp; FAQ toko sebelum menghubungkan WhatsApp.
        </p>
      </div>

      <form onSubmit={handleTest} className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Simulasi Pertanyaan Customer
          </label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-growthGreen px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Memproses..." : "Test AI Response"}
        </button>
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
        <div className="space-y-3">
          {result.sandboxMode && (
            <div className="rounded-lg bg-mintHighlight/60 border border-growthGreen/30 px-4 py-2 text-xs text-emeraldDeep">
              <strong>Mode Demo Sandbox:</strong> Menggunakan katalog contoh GlowSkin (hubungkan
              Supabase di Vercel nanti untuk memakai katalog toko Anda sendiri).
            </div>
          )}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2 rounded-xl bg-white border border-slate-200 p-5 space-y-3">
              <p className="text-xs font-semibold uppercase text-slate-500">AI Output</p>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{result.replyText}</p>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-2 text-xs">
              <p className="font-bold text-sm">Diagnostics</p>
              <p>Model: <span className="font-mono">{result.modelUsed}</span></p>
              <p>Intent: <span className="font-semibold">{result.intent}</span></p>
              <p>Confidence: <span className="font-semibold">{Math.round(result.confidence * 100)}%</span></p>
              <p>Handoff: <span className="font-semibold">{result.handoffTriggered ? "YES" : "NO"}</span></p>
              <p>Tools: <span className="font-mono">{result.toolsUsed.join(", ") || "none"}</span></p>
              <p>
                Lead Score: <span className="font-bold text-growthGreen">{result.updatedLeadScore.score}</span> (
                {result.updatedLeadScore.temperature})
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
