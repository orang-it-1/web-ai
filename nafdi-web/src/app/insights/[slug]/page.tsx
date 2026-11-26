import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { INSIGHT_ARTICLES } from "@/lib/articles";

export function generateStaticParams() {
  return INSIGHT_ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = INSIGHT_ARTICLES.find((a) => a.slug === slug);
  if (!article) notFound();

  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-6 w-full">
        <Link href="/insights" className="text-sm font-medium text-nafdiAccent hover:underline">
          ← Back to Insights
        </Link>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-nafdiAccent">
            {article.category} · {article.date}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{article.title}</h1>
        </div>
        <div className="space-y-4 text-slate-700 leading-relaxed">
          {article.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
