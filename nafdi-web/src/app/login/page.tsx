import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

const CLOSINGAI_URL = process.env.NEXT_PUBLIC_CLOSINGAI_URL ?? "http://localhost:3000";

export default function CorporateLoginPortalPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-5">
          <h1 className="text-2xl font-bold">NAFDI Account Portal</h1>
          <p className="text-sm text-slate-600">
            Access your ClosingAI SaaS workspace or request client support from PT Nafdi Global
            Teknologi.
          </p>
          <a
            href={`${CLOSINGAI_URL}/login`}
            className="block w-full text-center rounded-lg bg-nafdiInk py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition"
          >
            Continue to ClosingAI Login
          </a>
          <p className="text-xs text-center text-slate-500">
            New to ClosingAI?{" "}
            <Link href="/register" className="text-nafdiAccent font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
