import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function ConsultingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-6 py-16 space-y-10 w-full">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">
            Consulting Services
          </p>
          <h1 className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
            Strategic Technology &amp; AI Consulting
          </h1>
          <p className="mt-3 text-slate-600 max-w-2xl">
            We partner with business leaders to design practical systems, automate workflows, and
            deploy AI safely.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              title: "Business & Process Audit",
              desc: "Mapping customer communication bottlenecks, manual admin overhead, and high-ROI automation candidates.",
            },
            {
              title: "AI Architecture & Guardrails",
              desc: "Designing tool-calling pipelines, RAG knowledge retrieval, cost budgets, and UU PDP data compliance.",
            },
            {
              title: "Implementation & Integration",
              desc: "Hands-on engineering for web platforms, CRM synchronization, official messaging APIs, and local payment gateways.",
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl bg-white border border-slate-200 p-6">
              <h2 className="font-bold text-lg">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <Link
          href="/contact"
          className="inline-block rounded-lg bg-nafdiInk px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Request Consulting Discovery
        </Link>
      </main>
      <Footer />
    </div>
  );
}
