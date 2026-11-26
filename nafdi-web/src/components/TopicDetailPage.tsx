import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import type { TopicEntry } from "@/lib/site-content";

export function TopicDetailPage({
  entry,
  backHref,
  backLabel,
}: {
  entry: TopicEntry;
  backHref: string;
  backLabel: string;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 space-y-8 w-full">
        <Link href={backHref} className="text-sm font-medium text-nafdiAccent hover:underline">
          ← {backLabel}
        </Link>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">
            {entry.section}
          </p>
          <h1 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">{entry.title}</h1>
          <p className="mt-3 text-lg text-slate-600 leading-relaxed">{entry.subtitle}</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-8 space-y-6">
          <p className="text-slate-700 leading-relaxed">{entry.overview}</p>

          <div className="grid md:grid-cols-2 gap-6 pt-2">
            <div>
              <h2 className="font-bold text-sm uppercase tracking-wider text-slate-500">
                Key Capabilities
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                {entry.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-nafdiAccent shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-bold text-sm uppercase tracking-wider text-slate-500">
                Deliverables
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                {entry.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/request-consultation"
            className="rounded-lg bg-nafdiInk px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            Request Consultation
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
          >
            Contact Team
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
