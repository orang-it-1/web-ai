import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

export default function ClosingAIPrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-4 text-sm text-slate-700 leading-relaxed w-full">
        <h1 className="text-3xl font-bold">Kebijakan Privasi ClosingAI</h1>
        <p>
          ClosingAI dikelola oleh PT Nafdi Global Teknologi dengan kepatuhan terhadap Undang-Undang
          Pelindungan Data Pribadi (UU No. 27 Tahun 2022 / UU PDP).
        </p>
        <p>
          Setiap workspace bisnis berstatus sebagai Pengendali Data pelanggan akhirnya, sedangkan
          PT Nafdi Global Teknologi bertindak sebagai Prosesor Data dengan isolasi tenant berbasis
          Row Level Security (RLS) dan enkripsi token WhatsApp.
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
