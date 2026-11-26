import Link from "next/link";
import { ArrowRight, Bot, Briefcase, Layers, ShieldCheck } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

const CLOSINGAI_URL = process.env.NEXT_PUBLIC_CLOSINGAI_URL ?? "http://localhost:3000";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-6 py-24 md:py-32">
          <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent mb-4">
            PT Nafdi Global Teknologi · Technology · AI · Consulting
          </p>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 max-w-3xl leading-tight">
            Building smarter businesses through technology.
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl leading-relaxed">
            We help businesses grow through intelligent software products, practical AI automation,
            and strategic technology consulting.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/solutions"
              className="inline-flex items-center gap-2 rounded-lg bg-nafdiInk px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition"
            >
              Explore Solutions
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
            >
              Talk to Our Team
            </Link>
          </div>
        </section>

        {/* What We Do */}
        <section className="border-t border-slate-200 bg-white py-20">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">What We Do</h2>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Two focused pillars designed to turn strategy into working digital systems.
            </p>

            <div className="mt-10 grid md:grid-cols-2 gap-6">
              <Link
                href="/solutions"
                className="rounded-2xl border border-slate-200 p-8 bg-slate-50/50 hover:border-slate-300 transition block"
              >
                <Bot className="w-8 h-8 text-nafdiAccent mb-4" />
                <h3 className="text-xl font-semibold">AI &amp; Software Products</h3>
                <p className="mt-3 text-slate-600 leading-relaxed">
                  Multi-tenant SaaS products, official WhatsApp AI automation, and reliable backend
                  integrations engineered for real business operations.
                </p>
              </Link>
              <Link
                href="/consulting"
                className="rounded-2xl border border-slate-200 p-8 bg-slate-50/50 hover:border-slate-300 transition block"
              >
                <Briefcase className="w-8 h-8 text-nafdiAccent mb-4" />
                <h3 className="text-xl font-semibold">Technology &amp; AI Consulting</h3>
                <p className="mt-3 text-slate-600 leading-relaxed">
                  Architecture design, workflow automation, and digital transformation tailored to
                  measurable operational efficiency.
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* Flagship Product: ClosingAI */}
        <section id="products" className="py-20 border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-6">
            <div className="rounded-3xl bg-[#0B1511] text-white p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="inline-block rounded-full bg-[#D1FAE5] text-[#0B1511] px-3 py-1 text-xs font-semibold">
                  Flagship SaaS Product by NAFDI
                </span>
                <h2 className="mt-4 text-3xl md:text-4xl font-bold">ClosingAI</h2>
                <p className="mt-3 text-emerald-100/80 text-lg leading-relaxed">
                  Turn conversations into customers. An intelligent AI Sales Assistant &amp; WhatsApp
                  CRM built for growing online businesses.
                </p>
              </div>
              <a
                href={CLOSINGAI_URL}
                className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#D1FAE5] px-6 py-3.5 text-sm font-semibold text-[#0B1511] hover:bg-emerald-200 transition"
              >
                Visit ClosingAI
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Why NAFDI */}
        <section className="border-t border-slate-200 bg-white py-20">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Why NAFDI</h2>
            <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Layers,
                  title: "Practical Innovation",
                  desc: "Focused on solving real operational bottlenecks rather than hype.",
                },
                {
                  icon: Briefcase,
                  title: "Business-First Thinking",
                  desc: "Every technical choice ties directly to revenue, speed, or reliability.",
                },
                {
                  icon: ShieldCheck,
                  title: "Security by Design",
                  desc: "Strict data isolation, official APIs, and responsible AI guardrails.",
                },
                {
                  icon: Bot,
                  title: "Long-Term Partnership",
                  desc: "Systems built modularly so your technology scales alongside your team.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-slate-200 p-6">
                  <item.icon className="w-6 h-6 text-nafdiAccent mb-3" />
                  <h3 className="font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
