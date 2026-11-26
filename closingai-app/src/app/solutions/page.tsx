import Link from "next/link";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

export default function SolutionsIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-5xl mx-auto px-6 py-16 space-y-8 w-full">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">Solusi Berdasarkan Industri</h1>
          <p className="mt-2 text-slate-600">
            ClosingAI difokuskan untuk bisnis dengan 20–500 chat pelanggan per hari di WhatsApp.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Link
            href="/solutions/skincare"
            className="rounded-2xl bg-white border border-slate-200 p-6 hover:border-growthGreen transition"
          >
            <span className="text-xs font-bold uppercase text-growthGreen">Primary Niche</span>
            <h2 className="mt-2 font-bold text-xl">Skincare &amp; Beauty</h2>
            <p className="mt-2 text-sm text-slate-600">
              Konsultasi jenis kulit, rekomendasi produk dari katalog, dan cek stok varian otomatis.
            </p>
          </Link>

          <Link
            href="/solutions/fashion"
            className="rounded-2xl bg-white border border-slate-200 p-6 hover:border-growthGreen transition"
          >
            <span className="text-xs font-bold uppercase text-growthGreen">Secondary Niche</span>
            <h2 className="mt-2 font-bold text-xl">Fashion &amp; Apparel</h2>
            <p className="mt-2 text-sm text-slate-600">
              Jawab pertanyaan ukuran, warna, bahan, stok per varian, dan estimasi pengiriman.
            </p>
          </Link>

          <div className="rounded-2xl bg-white border border-slate-200 p-6">
            <span className="text-xs font-bold uppercase text-slate-500">Expansion Niche</span>
            <h2 className="mt-2 font-bold text-xl">F&amp;B &amp; Kuliner</h2>
            <p className="mt-2 text-sm text-slate-600">
              Info menu, harga paket, jam buka outlet, dan panduan pemesanan delivery.
            </p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
