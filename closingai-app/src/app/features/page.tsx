import Link from "next/link";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

const FEATURE_GROUPS = [
  {
    title: "1. AI Inbox & Human Takeover",
    desc: "Satu ruang chat 3-kolom untuk memantau balasan AI, saran Copilot, catatan internal tim, dan pengambilalihan chat secara instan.",
  },
  {
    title: "2. AI CRM & Lead Scoring Transparan",
    desc: "Setiap percakapan otomatis membangun profil kontak dan skor lead (0–100) lengkap dengan alasan minat beli.",
  },
  {
    title: "3. Katalog Produk Terstruktur",
    desc: "AI tidak menebak harga atau stok. Semua info produk, varian, dan promo diambil real-time dari database toko.",
  },
  {
    title: "4. AI Knowledge Base",
    desc: "Simpan FAQ, aturan ongkir, metode pembayaran, dan kebijakan retur agar AI menjawab konsisten sesuai SOP toko.",
  },
  {
    title: "5. Official Meta WhatsApp Cloud API",
    desc: "Menggunakan jalur resmi Meta dengan webhook terverifikasi, deduplikasi pesan, dan kepatuhan jendela layanan 24 jam.",
  },
  {
    title: "6. Analytics & Usage Control",
    desc: "Pantau funnel percakapan hingga order, waktu respons rata-rata, dan batas kuota AI bulanan per paket.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-6xl mx-auto px-6 py-16 space-y-10 w-full">
        <div className="max-w-2xl">
          <h1 className="text-3xl md:text-4xl font-bold">Fitur Lengkap ClosingAI</h1>
          <p className="mt-3 text-slate-600">
            Dirancang khusus untuk bisnis online Indonesia yang berjualan aktif lewat WhatsApp.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_GROUPS.map((f) => (
            <div key={f.title} className="rounded-2xl bg-white border border-slate-200 p-6">
              <h2 className="font-bold text-lg">{f.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <Link
          href="/demo"
          className="inline-block rounded-xl bg-growthGreen px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Lihat Simulasi Demo →
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
