import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="max-w-6xl mx-auto px-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-8 text-sm">
        <div>
          <p className="font-bold text-nafdiInk">PT Nafdi Global Teknologi</p>
          <p className="mt-2 text-slate-500 text-xs leading-relaxed">
            Technology, AI solutions, and strategic consulting for scalable business growth.
          </p>
        </div>

        <div className="space-y-2 text-slate-600">
          <p className="font-semibold text-nafdiInk">Company</p>
          <div className="flex flex-col gap-1.5 text-xs">
            <Link href="/about" className="hover:text-nafdiInk">About NAFDI</Link>
            <Link href="/careers" className="hover:text-nafdiInk">Careers</Link>
            <Link href="/insights" className="hover:text-nafdiInk">Insights</Link>
            <Link href="/contact" className="hover:text-nafdiInk">Contact</Link>
            <Link href="/request-consultation" className="hover:text-nafdiInk">Request Consultation</Link>
          </div>
        </div>

        <div className="space-y-2 text-slate-600">
          <p className="font-semibold text-nafdiInk">Solutions &amp; Services</p>
          <div className="flex flex-col gap-1.5 text-xs">
            <Link href="/solutions/technology-ai" className="hover:text-nafdiInk">Technology &amp; AI</Link>
            <Link href="/solutions/business-consulting" className="hover:text-nafdiInk">Business Consulting</Link>
            <Link href="/solutions/digital-transformation" className="hover:text-nafdiInk">Digital Transformation</Link>
            <Link href="/services/software-development" className="hover:text-nafdiInk">Software Development</Link>
            <Link href="/services/ai-development" className="hover:text-nafdiInk">AI Development</Link>
          </div>
        </div>

        <div className="space-y-2 text-slate-600">
          <p className="font-semibold text-nafdiInk">Products &amp; Industries</p>
          <div className="flex flex-col gap-1.5 text-xs">
            <Link href="/products/ai-sales-assistant" className="hover:text-nafdiInk">AI Sales Assistant</Link>
            <Link href="/products/whatsapp-crm" className="hover:text-nafdiInk">WhatsApp CRM</Link>
            <Link href="/industries/retail-ecommerce" className="hover:text-nafdiInk">Retail &amp; E-Commerce</Link>
            <Link href="/industries/beauty-skincare" className="hover:text-nafdiInk">Beauty &amp; Skincare</Link>
            <Link href="/industries/small-medium-business" className="hover:text-nafdiInk">Small &amp; Medium Business</Link>
          </div>
        </div>

        <div className="space-y-2 text-slate-600">
          <p className="font-semibold text-nafdiInk">Legal &amp; Portal</p>
          <div className="flex flex-col gap-1.5 text-xs">
            <Link href="/privacy-policy" className="hover:text-nafdiInk">Privacy Policy</Link>
            <Link href="/terms-of-service" className="hover:text-nafdiInk">Terms of Service</Link>
            <Link href="/cookie-policy" className="hover:text-nafdiInk">Cookie Policy</Link>
            <Link href="/login" className="hover:text-nafdiInk">Login</Link>
            <Link href="/register" className="hover:text-nafdiInk">Register</Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 mt-10 pt-6 border-t border-slate-100 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
        <p>© {new Date().getFullYear()} PT Nafdi Global Teknologi. All rights reserved.</p>
        <p>Jakarta, Indonesia</p>
      </div>
    </footer>
  );
}
