import Link from "next/link";

export function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold tracking-tight text-lg flex items-center gap-2 text-nafdiInk">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-nafdiInk text-white text-sm font-bold">
            N
          </span>
          <span>NAFDI</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/about" className="hover:text-nafdiInk transition">About</Link>
          <Link href="/solutions" className="hover:text-nafdiInk transition">Solutions</Link>
          <Link href="/services" className="hover:text-nafdiInk transition">Services</Link>
          <Link href="/products" className="hover:text-nafdiInk transition">Products</Link>
          <Link href="/industries" className="hover:text-nafdiInk transition">Industries</Link>
          <Link href="/insights" className="hover:text-nafdiInk transition">Insights</Link>
          <Link href="/careers" className="hover:text-nafdiInk transition">Careers</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-nafdiInk">
            Login
          </Link>
          <Link
            href="/request-consultation"
            className="rounded-lg bg-nafdiInk px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition"
          >
            Consult
          </Link>
        </div>
      </div>
    </header>
  );
}
