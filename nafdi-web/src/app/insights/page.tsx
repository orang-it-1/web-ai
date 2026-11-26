import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { INSIGHT_ARTICLES, INSIGHT_CATEGORIES } from "@/lib/articles";

export default function InsightsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 space-y-8 w-full">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">
            Insights
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Insights &amp; Engineering Notes</h1>
          <p className="mt-2 text-slate-600">
            Practical guides on AI systems, WhatsApp commerce, and software architecture.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/insights"
            className="rounded-full bg-nafdiInk text-white px-3.5 py-1.5 text-xs font-semibold"
          >
            All Topics
          </Link>
          {INSIGHT_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/insights/category/${cat.slug}`}
              className="rounded-full bg-white border border-slate-200 text-slate-700 px-3.5 py-1.5 text-xs font-semibold hover:bg-slate-50"
            >
              {cat.label}
            </Link>
          ))}
        </div>

        <div className="space-y-4">
          {INSIGHT_ARTICLES.map((a) => (
            <Link
              key={a.slug}
              href={`/insights/${a.slug}`}
              className="block rounded-xl bg-white border border-slate-200 p-6 hover:border-slate-300 transition"
            >
              <p className="text-xs text-slate-400">
                {a.category} · {a.date}
              </p>
              <h2 className="mt-1 font-bold text-lg">{a.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{a.summary}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
