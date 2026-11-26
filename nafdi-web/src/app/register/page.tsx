import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

const CLOSINGAI_URL = process.env.NEXT_PUBLIC_CLOSINGAI_URL ?? "http://localhost:3000";

export default function CorporateRegisterPortalPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-5">
          <h1 className="text-2xl font-bold">Get Started with NAFDI</h1>
          <p className="text-sm text-slate-600">
            Start a 7-day trial on our flagship SaaS product ClosingAI, or request a consulting
            discovery session for custom projects.
          </p>
          <a
            href={`${CLOSINGAI_URL}/register`}
            className="block w-full text-center rounded-lg bg-[#166534] py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
          >
            Register ClosingAI Trial
          </a>
          <Link
            href="/request-consultation"
            className="block w-full text-center rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
          >
            Request Consulting Instead
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
