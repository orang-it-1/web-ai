import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { INSIGHT_ARTICLES, INSIGHT_CATEGORIES } from "@/lib/articles";

export function generateStaticParams() {
  return INSIGHT_CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function InsightCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = INSIGHT_CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const filtered = INSIGHT_ARTICLES.filter((a) => a.categorySlug === slug);

  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-6 py-16 space-y-8 w-full">
        <Link href="/insights" className="text-sm font-medium text-nafdiAccent hover:underline">
          ← All Insights
        </Link>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">
            Category
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{category.label}</h1>
        </div>
        <div className="space-y-4">
          {filtered.map((a) => (
            <Link
              key={a.slug}
              href={`/insights/${a.slug}`}
              className="block rounded-xl bg-white border border-slate-200 p-6 hover:border-slate-300 transition"
            >
              <p className="text-xs text-slate-400">{a.date}</p>
              <h2 className="mt-1 font-bold text-lg">{a.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{a.summary}</p>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
