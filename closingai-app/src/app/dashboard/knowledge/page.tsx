"use client";

import { useEffect, useState } from "react";

type KnowledgeItem = {
  id: string;
  category: string;
  title: string;
  source_type: string;
  content: string;
  status: string;
};

export default function KnowledgeBasePage() {
  const [sources, setSources] = useState<KnowledgeItem[]>([]);
  const [category, setCategory] = useState("faq");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/knowledge")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.sources) setSources(d.sources);
      })
      .catch(() => {});
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/v1/knowledge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, title, source_type: "faq", content }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal menambah knowledge (pastikan sudah login).");
      return;
    }
    setSources((prev) => [data.source, ...prev]);
    setTitle("");
    setContent("");
    setFeedback("Knowledge Base berhasil disimpan.");
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Knowledge Base</h1>
        <p className="text-sm text-slate-600">
          Simpan FAQ, kebijakan pengiriman, cara pembayaran, dan aturan toko. (Untuk harga &amp;
          stok, gunakan menu Products.)
        </p>
      </div>

      <form onSubmit={handleAdd} className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="faq">FAQ</option>
              <option value="shipping">Shipping &amp; Ongkir</option>
              <option value="payment">Payment</option>
              <option value="returns">Returns &amp; Refund</option>
              <option value="store">Jam Operasional</option>
              <option value="policies">Policies</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Judul</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Jadwal Pengiriman & Ekspedisi"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Isi Pengetahuan</label>
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Order sebelum jam 15.00 WIB dikirim di hari yang sama via JNE, J&T, atau SiCepat."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-growthGreen px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Simpan ke Knowledge Base
        </button>
        {feedback && <p className="text-xs font-medium text-emeraldDeep">{feedback}</p>}
      </form>

      <div className="space-y-3">
        {sources.map((s) => (
          <div key={s.id} className="rounded-xl bg-white border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-growthGreen">{s.category}</span>
              <span className="text-xs text-slate-500">{s.status}</span>
            </div>
            <h3 className="mt-1 font-bold text-sm">{s.title}</h3>
            <p className="mt-1 text-xs text-slate-600 whitespace-pre-wrap">{s.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
