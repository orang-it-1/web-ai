import Link from "next/link";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

export default function SkincareSolutionPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 space-y-6 w-full">
        <span className="inline-block rounded-full bg-mintHighlight text-growthGreen px-3 py-1 text-xs font-bold">
          Skincare &amp; Beauty
        </span>
        <h1 className="text-3xl md:text-4xl font-bold">
          AI Sales Assistant untuk Brand Skincare &amp; Beauty
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Pelanggan skincare sering bertanya hal berulang sebelum membeli: cocok untuk kulit
          sensitif atau berjerawat, urutan pemakaian, hingga varian ukuran (10ml, 20ml, 30ml).
          ClosingAI membantu menjawab cepat tanpa membuat klaim medis berlebihan.
        </p>
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2 text-sm">
          <p className="font-bold">Guardrails Khusus Skincare:</p>
          <ul className="list-disc pl-5 text-slate-600 space-y-1">
            <li>Tidak memberikan diagnosis atau klaim medis yang tidak ada di data produk.</li>
            <li>Menyebutkan harga &amp; stok varian langsung dari database katalog.</li>
            <li>Otomatis handoff ke admin jika customer melaporkan iritasi atau komplain.</li>
          </ul>
        </div>
        <Link
          href="/demo"
          className="inline-block rounded-xl bg-growthGreen px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Coba Simulasi Skincare di Demo →
        </Link>
      </main>
      <PublicFooter />
    </div>
  );
}
