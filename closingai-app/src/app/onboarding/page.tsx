"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function OnboardingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [businessCategory, setBusinessCategory] = useState("skincare");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    const autoSlug = value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    setSlug(autoSlug);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/v1/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, businessCategory, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal membuat workspace");
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error membuat workspace");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-softWhite flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-8 shadow-sm">
        <span className="inline-block rounded-full bg-mintHighlight text-growthGreen px-3 py-1 text-xs font-semibold">
          Step 1 · Setup Toko
        </span>
        <h1 className="mt-4 text-2xl font-bold text-emeraldDeep">Buat Workspace Bisnis</h1>
        <p className="mt-1 text-sm text-slate-600">
          Setiap workspace memiliki katalog produk, pelanggan, nomor WhatsApp, dan AI terisolasi.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nama Toko / Bisnis</label>
            <input
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="GlowSkin Official"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Slug Workspace</label>
            <input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="glowskin-official"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Kategori Industri</label>
            <select
              value={businessCategory}
              onChange={(e) => setBusinessCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm bg-white"
            >
              <option value="skincare">Skincare &amp; Beauty</option>
              <option value="fashion">Fashion &amp; Apparel</option>
              <option value="fnb">F&amp;B / Kuliner</option>
              <option value="other">Lainnya</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Deskripsi Singkat (Opsional)</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Toko skincare lokal untuk kulit sensitif & berjerawat."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-growthGreen py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? "Menyiapkan Workspace..." : "Buat Workspace & Mulai"}
          </button>
        </form>
      </div>
    </div>
  );
}
