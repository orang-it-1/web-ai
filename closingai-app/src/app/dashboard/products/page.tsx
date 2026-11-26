"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

type Product = {
  id: string;
  name: string;
  sku: string | null;
  category: string | null;
  price_idr: number;
  stock: number;
  is_active: boolean;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [priceIdr, setPriceIdr] = useState("129000");
  const [stock, setStock] = useState("20");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/products")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products) setProducts(data.products);
      })
      .catch(() => {});
  }, []);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const res = await fetch("/api/v1/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        sku: sku || null,
        price_idr: Number(priceIdr),
        stock: Number(stock),
        is_active: true,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal menyimpan produk (pastikan Supabase & login aktif).");
      return;
    }

    setProducts((prev) => [data.product, ...prev]);
    setName("");
    setSku("");
    setFeedback("Produk tersimpan ke database.");
  }

  async function handleToggleActive(p: Product) {
    const res = await fetch(`/api/v1/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !p.is_active }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, is_active: !p.is_active } : item))
      );
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/v1/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Product Catalog</h1>
        <p className="text-sm text-slate-600">
          Sumber kebenaran harga &amp; stok. AI akan membaca data ini langsung via tool calling.
        </p>
      </div>

      <form
        onSubmit={handleCreateProduct}
        className="rounded-xl bg-white border border-slate-200 p-5 grid sm:grid-cols-5 gap-3 items-end"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Produk</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Glow Serum 30ml"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">SKU</label>
          <input
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="GS-30"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Harga (Rp)</label>
          <input
            required
            type="number"
            min={0}
            value={priceIdr}
            onChange={(e) => setPriceIdr(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <div className="w-20">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Stok</label>
            <input
              required
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-growthGreen px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        </div>
      </form>

      {feedback && (
        <div className="rounded-lg bg-mintHighlight/60 border border-growthGreen/30 px-4 py-2.5 text-xs font-medium text-emeraldDeep">
          {feedback}
        </div>
      )}

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-xs">
                  Belum ada produk di katalog workspace ini.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-slate-500">{p.sku ?? "—"}</td>
                  <td className="px-4 py-3">Rp{p.price_idr.toLocaleString("id-ID")}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(p)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.is_active
                          ? "bg-mintHighlight text-growthGreen"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {p.is_active ? "Aktif" : "Nonaktif"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                      aria-label={`Hapus ${p.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
