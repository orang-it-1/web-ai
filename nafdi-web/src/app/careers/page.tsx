import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function CareersPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-6 w-full">
        <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">Careers</p>
        <h1 className="text-3xl font-bold tracking-tight">Build With PT Nafdi Global Teknologi</h1>
        <p className="text-slate-600 leading-relaxed">
          We value pragmatic engineers, product builders, and problem solvers who care deeply about
          reliability, security, and real customer outcomes.
        </p>
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
          <h2 className="font-bold text-base">Open Talent Network</h2>
          <p className="text-sm text-slate-600">
            We are not listing fixed full-time openings right now, but we welcome introductions from
            Full-Stack TypeScript Engineers, AI Systems Builders, and Product Designers.
          </p>
          <Link
            href="/contact"
            className="inline-block rounded-lg bg-nafdiInk px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Send Your Profile via Contact Form
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
