import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageSquareText, ShieldCheck, Sparkles } from "lucide-react";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

const PLANS = [
  {
    name: "Starter",
    price: "Rp99.000",
    popular: false,
    features: ["1 WhatsApp Channel", "500 AI Replies / bulan", "Product Knowledge", "Basic Inbox & Leads"],
  },
  {
    name: "Pro",
    price: "Rp249.000",
    popular: true,
    features: [
      "1 WhatsApp Channel",
      "2.500 AI Replies / bulan",
      "Smart Lead Scoring",
      "Follow-up Tools & Analytics",
    ],
  },
  {
    name: "Business",
    price: "Rp499.000",
    popular: false,
    features: [
      "3 WhatsApp Channels",
      "10.000 AI Replies / bulan",
      "Team Inbox & Roles",
      "Advanced Automations",
    ],
  },
];

export default function ClosingAILandingPage() {
  return (
    <div className="min-h-screen bg-softWhite text-emeraldDeep flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-emeraldDeep text-white py-20 md:py-28">
          <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-mintHighlight/15 text-mintHighlight px-3 py-1 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                AI Sales Assistant untuk WhatsApp Business
              </span>
              <h1 className="mt-5 text-4xl md:text-5xl font-bold leading-tight">
                Turn conversations into customers.
              </h1>
              <p className="mt-5 text-slate-300 text-lg leading-relaxed">
                Balas chat pelanggan lebih cepat 24/7, jawab harga &amp; stok langsung dari katalog
                toko tanpa mengarang, dan deteksi <em>Hot Leads</em> siap checkout otomatis.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl bg-mintHighlight px-6 py-3.5 text-sm font-bold text-emeraldDeep hover:bg-emerald-200 transition"
                >
                  Coba Demo Interaktif
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition"
                >
                  Buka Workspace
                </Link>
              </div>
              <p className="mt-4 text-xs text-slate-400">
                Produk resmi dari PT Nafdi Global Teknologi · Menggunakan Meta WhatsApp Cloud API
              </p>
            </div>

            {/* Simulated Conversation Card */}
            <div className="rounded-2xl bg-white text-emeraldDeep p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <p className="font-semibold text-sm">GlowSkin Official · AI Active</p>
                  <p className="text-xs text-slate-500">Lead Score: 85 (Hot Lead)</p>
                </div>
                <span className="rounded-full bg-mintHighlight text-growthGreen px-2.5 py-1 text-xs font-semibold">
                  Auto Reply
                </span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="rounded-xl bg-slate-100 p-3 max-w-[85%]">
                  Kak, Glow Serum 30ml ready? Harganya berapa untuk kulit sensitif?
                </div>
                <div className="rounded-xl bg-emeraldDeep text-white p-3 max-w-[85%] ml-auto">
                  Halo Kak! Glow Serum 30ml masih ready (stok 24 pcs) seharga Rp129.000. Formulanya
                  gentle dan cocok untuk kulit sensitif. Mau sekalian saya bantu proses ordernya?
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Sumber: DB Katalog (SKU GS-30)</span>
                <span className="text-growthGreen font-semibold">Intent: Stock &amp; Price</span>
              </div>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-2xl md:text-3xl font-bold text-center">
            Dibangun untuk Jualan di WhatsApp, Bukan Chatbot Kaku
          </h2>
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: "Harga & Stok Akurat dari Database",
                desc: "AI memanggil data produk secara real-time—tidak pernah mengarang harga, promo, atau stok.",
              },
              {
                icon: Sparkles,
                title: "Lead Scoring Transparan",
                desc: "Ketahui siapa yang sekadar tanya dan siapa yang siap checkout beserta alasan skornya.",
              },
              {
                icon: MessageSquareText,
                title: "Human Takeover Instan",
                desc: "Saat admin mengambil alih chat atau customer minta bicara ke manusia, AI otomatis berhenti.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl bg-white border border-slate-200 p-6">
                <item.icon className="w-7 h-7 text-growthGreen mb-4" />
                <h3 className="font-bold text-lg">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="bg-white border-t border-slate-200 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold">Paket Harga Sederhana</h2>
              <p className="mt-2 text-sm text-slate-600">
                Mulai dengan Trial 7 Hari (100 AI replies). Biaya percakapan resmi Meta WhatsApp
                ditagihkan langsung ke akun WABA bisnis Anda.
              </p>
            </div>
            <div className="mt-12 grid md:grid-cols-3 gap-6">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`rounded-2xl p-7 border flex flex-col ${
                    plan.popular
                      ? "border-growthGreen bg-emeraldDeep text-white shadow-xl"
                      : "border-slate-200 bg-softWhite text-emeraldDeep"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg">{plan.name}</h3>
                    {plan.popular && (
                      <span className="rounded-full bg-mintHighlight text-emeraldDeep px-2.5 py-0.5 text-xs font-bold">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-4 text-3xl font-bold">
                    {plan.price}
                    <span className="text-sm font-normal opacity-75"> / bulan</span>
                  </p>
                  <ul className="mt-6 space-y-3 text-sm flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-mintHighlight shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/register"
                    className={`mt-8 block text-center rounded-xl py-2.5 text-sm font-semibold transition ${
                      plan.popular
                        ? "bg-mintHighlight text-emeraldDeep hover:bg-emerald-200"
                        : "bg-emeraldDeep text-white hover:bg-slate-800"
                    }`}
                  >
                    Mulai Sekarang
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
