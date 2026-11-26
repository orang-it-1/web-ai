import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-4 text-sm text-slate-700 leading-relaxed w-full">
        <h1 className="text-3xl font-bold text-slate-900">Cookie Policy</h1>
        <p>
          PT Nafdi Global Teknologi uses strictly necessary cookies for authentication, security, and
          language preferences. Optional analytics cookies are only enabled with appropriate consent.
        </p>
      </main>
      <Footer />
    </div>
  );
}
