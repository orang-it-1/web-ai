import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

const CLOSINGAI_URL = process.env.NEXT_PUBLIC_CLOSINGAI_URL ?? "http://localhost:3000";

export default function AiSalesAssistantProductPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-6 py-16 space-y-10 w-full">
        <Link href="/products" className="text-sm font-medium text-nafdiAccent hover:underline">
          ← All Products
        </Link>

        <div className="rounded-3xl bg-[#0B1511] text-white p-8 md:p-12 space-y-5">
          <span className="inline-block rounded-full bg-[#D1FAE5] text-[#0B1511] px-3 py-1 text-xs font-bold">
            ClosingAI by PT Nafdi Global Teknologi
          </span>
          <h1 className="text-3xl md:text-4xl font-bold">AI Sales Assistant for WhatsApp</h1>
          <p className="text-emerald-100/85 max-w-2xl leading-relaxed">
            Automate customer inquiries, recommend products directly from your database catalog,
            qualify leads with transparent scoring, and let your team take over seamlessly.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <a
              href={`${CLOSINGAI_URL}/demo`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D1FAE5] px-6 py-3 text-sm font-bold text-[#0B1511] hover:bg-emerald-200 transition"
            >
              Try Interactive Demo
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/request-consultation"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
            >
              Request Enterprise Setup
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {[
            "Official Meta WhatsApp Business Cloud API integration",
            "Deterministic price & stock lookup (zero invented prices)",
            "Auto Reply, Copilot, and Human Takeover modes",
            "Multi-tenant PostgreSQL Row Level Security (RLS)",
          ].map((item) => (
            <div key={item} className="rounded-xl bg-white border border-slate-200 p-5 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
              <span className="text-sm font-medium text-slate-800">{item}</span>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
