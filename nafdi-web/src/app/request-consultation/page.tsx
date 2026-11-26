"use client";

import { useState } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function RequestConsultationPage() {
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      company: String(fd.get("company") ?? ""),
      topic: "consulting",
      message: `Consultation Focus: ${String(fd.get("focus") ?? "")}\n\n${String(fd.get("message") ?? "")}`,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to submit consultation request");
      setStatus("sent");
      e.currentTarget.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Unexpected error");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-nafdiSurface text-nafdiInk">
      <Navbar />
      <main className="flex-1 py-16 px-6 w-full">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-nafdiAccent">
            Advisory &amp; Engineering
          </p>
          <h1 className="mt-2 text-2xl font-bold">Request a Consultation</h1>
          <p className="mt-2 text-sm text-slate-600">
            Share your business goals and technical requirements. Our team will schedule a discovery
            session.
          </p>

          {status === "sent" ? (
            <div className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
              Your consultation request has been received. Our team will reach out via email.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input name="name" required className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Work Email</label>
                <input name="email" type="email" required className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Company / Organization</label>
                <input name="company" required className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Consultation Area</label>
                <select name="focus" className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm bg-white">
                  <option value="AI Sales & WhatsApp Automation">AI Sales &amp; WhatsApp Automation</option>
                  <option value="Custom Software / SaaS Engineering">Custom Software / SaaS Engineering</option>
                  <option value="Digital Transformation">Digital Transformation</option>
                  <option value="Technology & Architecture Audit">Technology &amp; Architecture Audit</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Project Context</label>
                <textarea name="message" rows={4} required className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              {status === "error" && <p className="text-sm text-red-600">{errorMsg}</p>}
              <button
                type="submit"
                disabled={status === "submitting"}
                className="w-full rounded-lg bg-nafdiInk py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {status === "submitting" ? "Submitting..." : "Request Consultation"}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
