import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import type { TopicEntry } from "@/lib/site-content";

export function TopicIndexPage({
  eyebrow,
  title,
  description,
  basePath,
  entries,
}: {
  eyebrow: string;
  title: string;
  description: string;
  basePath: string;
  entries: TopicEntry[];
}) {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-6 py-16 space-y-10 w-full">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">{title}</h1>
          <p className="mt-3 text-slate-600 max-w-2xl">{description}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entries.map((item) => (
            <Link
              key={item.slug}
              href={`${basePath}/${item.slug}`}
              className="rounded-2xl bg-white border border-slate-200 p-6 hover:border-slate-300 transition flex flex-col justify-between"
            >
              <div>
                <h2 className="font-bold text-lg text-slate-900">{item.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.subtitle}</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-nafdiAccent">
                Learn more
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
