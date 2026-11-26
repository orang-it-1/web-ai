import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PublicFooter } from "@/components/PublicFooter";
import { PublicNavbar } from "@/components/PublicNavbar";

const TIERS = [
  {
    name: "Starter",
    price: "Rp99.000",
    features: ["1 WhatsApp Channel", "500 AI Replies / bulan", "Product Knowledge", "Basic Inbox & Leads"],
  },
  {
    name: "Pro",
    price: "Rp249.000",
    popular: true,
    features: ["1 WhatsApp Channel", "2.500 AI Replies / bulan", "Smart Lead Scoring", "Follow-up & Analytics"],
  },
  {
    name: "Business",
    price: "Rp499.000",
    features: ["3 WhatsApp Channels", "10.000 AI Replies / bulan", "Team Inbox & Roles", "Advanced Automations"],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-softWhite text-emeraldDeep">
      <PublicNavbar />
      <main className="flex-1 max-w-6xl mx-auto px-6 py-16 space-y-10 w-full">
        <div className="text-center max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold">Paket Harga ClosingAI</h1>
          <p className="mt-3 text-slate-600 text-sm">
            Setiap akun baru mendapat Trial 7 Hari (100 AI replies). Biaya percakapan resmi Meta
            WhatsApp ditagihkan langsung oleh Meta ke akun WABA bisnis Anda.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl p-7 border flex flex-col ${
                tier.popular
                  ? "border-growthGreen bg-emeraldDeep text-white shadow-xl"
                  : "border-slate-200 bg-white text-emeraldDeep"
              }`}
            >
              <h2 className="font-bold text-lg">{tier.name}</h2>
              <p className="mt-4 text-3xl font-bold">
                {tier.price}
                <span className="text-sm font-normal opacity-75"> / bulan</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-mintHighlight shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className={`mt-8 block text-center rounded-xl py-2.5 text-sm font-semibold ${
                  tier.popular
                    ? "bg-mintHighlight text-emeraldDeep hover:bg-emerald-200"
                    : "bg-emeraldDeep text-white hover:bg-slate-800"
                }`}
              >
                Pilih {tier.name}
              </Link>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
