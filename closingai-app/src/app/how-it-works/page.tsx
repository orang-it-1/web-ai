import Link from "next/link";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

const STEPS = [
  { step: "01", title: "Buat Workspace Toko", desc: "Daftar akun dan atur profil toko dalam 1 menit." },
  { step: "02", title: "Masukkan Katalog & FAQ", desc: "Tambahkan produk, varian, stok, dan aturan pengiriman." },
  { step: "03", title: "Uji di AI Playground", desc: "Simulasikan chat pembeli sebelum AI melayani customer nyata." },
  { step: "04", title: "Hubungkan WhatsApp Resmi", desc: "Sambungkan nomor WhatsApp Business via Meta Cloud API." },
  { step: "05", title: "Pantau & Take Over Kapan Saja", desc: "Biarkan AI membalas cepat, dan ambil alih chat hot lead dengan 1 klik." },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 space-y-10 w-full">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">Cara Kerja ClosingAI</h1>
          <p className="mt-2 text-slate-600">Dari setup katalog hingga closing pertama di WhatsApp.</p>
        </div>

        <div className="space-y-4">
          {STEPS.map((s) => (
            <div key={s.step} className="rounded-2xl bg-white border border-slate-200 p-6 flex gap-5 items-start">
              <span className="h-10 w-10 rounded-xl bg-emeraldDeep text-mintHighlight font-bold flex items-center justify-center shrink-0">
                {s.step}
              </span>
              <div>
                <h2 className="font-bold text-lg">{s.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <Link
          href="/register"
          className="inline-block rounded-xl bg-growthGreen px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Mulai Trial Gratis 7 Hari
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
