import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PRODUCTS } from "@/lib/site-content";

const CLOSINGAI_URL = process.env.NEXT_PUBLIC_CLOSINGAI_URL ?? "http://localhost:3000";

export default function ProductsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-6 py-16 space-y-10 w-full">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">
            Software Products by NAFDI
          </p>
          <h1 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">Our Products</h1>
          <p className="mt-3 text-slate-600 max-w-2xl">
            Focused SaaS products engineered to solve concrete operational and sales bottlenecks.
          </p>
        </div>

        <div className="rounded-3xl bg-[#0B1511] text-white p-8 md:p-12 space-y-5">
          <span className="inline-block rounded-full bg-[#D1FAE5] text-[#0B1511] px-3 py-1 text-xs font-bold">
            Flagship Product
          </span>
          <h2 className="text-3xl font-bold">ClosingAI — AI Sales Assistant</h2>
          <p className="text-emerald-100/85 max-w-2xl leading-relaxed">
            Turn conversations into customers. Official WhatsApp Business automation, live product
            catalog lookup, transparent lead scoring, and instant human takeover.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/products/ai-sales-assistant"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D1FAE5] px-6 py-3 text-sm font-bold text-[#0B1511] hover:bg-emerald-200 transition"
            >
              Product Details
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={CLOSINGAI_URL}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              Launch ClosingAI App
            </a>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {PRODUCTS.map((p) => (
            <Link
              key={p.slug}
              href={`/products/${p.slug}`}
              className="rounded-2xl bg-white border border-slate-200 p-6 hover:border-slate-300 transition block"
            >
              <h3 className="font-bold text-lg text-slate-900">{p.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{p.subtitle}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-nafdiAccent">
                View product specification <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
