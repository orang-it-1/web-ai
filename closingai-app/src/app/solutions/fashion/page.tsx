import Link from "next/link";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

export default function FashionSolutionPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 space-y-6 w-full">
        <span className="inline-block rounded-full bg-mintHighlight text-growthGreen px-3 py-1 text-xs font-bold">
          Fashion &amp; Apparel
        </span>
        <h1 className="text-3xl md:text-4xl font-bold">
          AI Sales Assistant untuk Toko Fashion &amp; Hijab
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Saat promo atau live shopping, chat menanyakan ukuran (S/M/L/XL), warna yang tersisa,
          bahan kain, dan batas pengiriman hari ini menumpuk sekaligus. ClosingAI membantu
          menjawab instan dan menandai pembeli yang siap transfer.
        </p>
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
