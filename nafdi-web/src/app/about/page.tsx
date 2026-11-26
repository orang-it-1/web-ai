import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-6 w-full">
        <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">
          About NAFDI
        </p>
        <h1 className="text-3xl font-bold tracking-tight">About PT Nafdi Global Teknologi</h1>
        <p className="text-slate-600 leading-relaxed">
          PT Nafdi Global Teknologi (NAFDI) is a technology and AI company focused on building
          practical digital products and scalable automation systems for modern businesses.
        </p>
        <div className="grid sm:grid-cols-2 gap-6 pt-4">
          <div className="rounded-xl bg-white border border-slate-200 p-6">
            <h2 className="font-bold text-lg">Vision</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Become a trusted technology partner that bridges practical AI engineering with real
              commercial outcomes across Southeast Asia and global markets.
            </p>
          </div>
          <div className="rounded-xl bg-white border border-slate-200 p-6">
            <h2 className="font-bold text-lg">Mission</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Build reliable SaaS products like ClosingAI, design resilient architectures, and help
              businesses automate repetitive operations responsibly.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
