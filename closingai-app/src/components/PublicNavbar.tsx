import Link from "next/link";

export function PublicNavbar() {
  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-lg text-emeraldDeep">
          <span className="h-8 w-8 rounded-lg bg-emeraldDeep text-mintHighlight flex items-center justify-center text-sm font-bold">
            C
          </span>
          <span>ClosingAI</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/features" className="hover:text-emeraldDeep">
            Fitur
          </Link>
          <Link href="/how-it-works" className="hover:text-emeraldDeep">
            Cara Kerja
          </Link>
          <Link href="/solutions" className="hover:text-emeraldDeep">
            Solusi
          </Link>
          <Link href="/pricing" className="hover:text-emeraldDeep">
            Harga
          </Link>
          <Link href="/demo" className="hover:text-emeraldDeep">
            Demo
          </Link>
          <Link href="/faq" className="hover:text-emeraldDeep">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-slate-700 hover:text-emeraldDeep">
            Masuk
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-growthGreen px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 transition"
          >
            Trial 7 Hari
          </Link>
        </div>
      </div>
    </header>
  );
}
