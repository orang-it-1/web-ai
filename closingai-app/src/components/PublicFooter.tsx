import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="max-w-6xl mx-auto px-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div>
          <p className="font-bold text-emeraldDeep">ClosingAI</p>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            Turn conversations into customers. Produk AI Sales Assistant &amp; WhatsApp CRM oleh PT
            Nafdi Global Teknologi.
          </p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-emeraldDeep">Produk</p>
          <div className="flex flex-col gap-1.5 text-xs text-slate-600">
            <Link href="/features" className="hover:text-emeraldDeep">Fitur Lengkap</Link>
            <Link href="/how-it-works" className="hover:text-emeraldDeep">Cara Kerja</Link>
            <Link href="/pricing" className="hover:text-emeraldDeep">Paket Harga</Link>
            <Link href="/demo" className="hover:text-emeraldDeep">Demo Interaktif</Link>
          </div>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-emeraldDeep">Solusi Niche</p>
          <div className="flex flex-col gap-1.5 text-xs text-slate-600">
            <Link href="/solutions" className="hover:text-emeraldDeep">Semua Industri</Link>
            <Link href="/solutions/skincare" className="hover:text-emeraldDeep">Skincare &amp; Beauty</Link>
            <Link href="/solutions/fashion" className="hover:text-emeraldDeep">Fashion &amp; Apparel</Link>
            <Link href="/faq" className="hover:text-emeraldDeep">FAQ</Link>
          </div>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-emeraldDeep">Legal &amp; Akun</p>
          <div className="flex flex-col gap-1.5 text-xs text-slate-600">
            <Link href="/privacy" className="hover:text-emeraldDeep">Privacy Policy (UU PDP)</Link>
            <Link href="/terms" className="hover:text-emeraldDeep">Terms of Service</Link>
            <Link href="/login" className="hover:text-emeraldDeep">Login</Link>
            <Link href="/register" className="hover:text-emeraldDeep">Daftar Trial</Link>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-6 mt-10 pt-6 border-t border-slate-100 text-xs text-slate-500 text-center">
        © {new Date().getFullYear()} ClosingAI — A product by PT Nafdi Global Teknologi.
      </div>
    </footer>
  );
}
