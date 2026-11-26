import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

const FAQS = [
  {
    q: "Apakah ClosingAI memakai WhatsApp Web tidak resmi?",
    a: "Tidak. ClosingAI hanya menggunakan jalur resmi Meta WhatsApp Business Cloud API sehingga aman dari risiko pemblokiran metode unofficial.",
  },
  {
    q: "Apakah AI bisa mengarang harga atau stok produk?",
    a: "Tidak. Harga, diskon, dan stok diambil secara deterministik dari database katalog toko Anda melalui tool calling, bukan tebakan teks.",
  },
  {
    q: "Bagaimana jika admin ingin membalas langsung?",
    a: "Setiap chat memiliki tombol Human Takeover. Saat admin membalas, AI otomatis berhenti mengirim pesan pada percakapan tersebut.",
  },
  {
    q: "Bagaimana dengan biaya percakapan resmi Meta WhatsApp?",
    a: "Biaya percakapan/template Meta ditagihkan langsung oleh Meta ke metode pembayaran akun WABA bisnis Anda, terpisah dari biaya langganan platform ClosingAI.",
  },
];

export default function FaqPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-8 w-full">
        <div>
          <h1 className="text-3xl font-bold">Pertanyaan yang Sering Diajukan (FAQ)</h1>
          <p className="mt-2 text-sm text-slate-600">
            Informasi teknis, keamanan, dan paket langganan ClosingAI.
          </p>
        </div>
        <div className="space-y-4">
          {FAQS.map((item) => (
            <div key={item.q} className="rounded-xl bg-white border border-slate-200 p-6">
              <h2 className="font-bold text-base">{item.q}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
