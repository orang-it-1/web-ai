import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-nafdiAccent">404</p>
        <h1 className="mt-2 text-3xl md:text-4xl font-bold">Page Not Found</h1>
        <p className="mt-3 text-sm text-slate-600 max-w-md">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href="/"
            className="rounded-lg bg-nafdiInk px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Back to Home
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Contact Support
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
