"use client";

import { useEffect, useState } from "react";

type ContactItem = {
  id: string;
  name: string | null;
  phone_e164: string;
  email: string | null;
  source: string;
  tags: string[];
  last_interaction_at: string;
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+628");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/v1/contacts")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.contacts) setContacts(d.contacts);
      })
      .catch(() => {});
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/v1/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone_e164: phone }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal menambah kontak.");
      return;
    }
    setContacts((prev) => [data.contact, ...prev]);
    setName("");
    setPhone("+628");
    setFeedback("Kontak tersimpan.");
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Contacts</h1>
        <p className="text-sm text-slate-600">
          Database pelanggan terpusat dari WhatsApp dan input manual.
        </p>
      </div>

      <form onSubmit={handleAdd} className="rounded-xl bg-white border border-slate-200 p-5 grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Nama</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Siti Rahma"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Nomor WhatsApp (E.164)</label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+628123456789"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-growthGreen px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Tambah Kontak
        </button>
      </form>

      {feedback && <p className="text-xs font-medium text-emeraldDeep">{feedback}</p>}

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">WhatsApp</th>
              <th className="px-4 py-3">Sumber</th>
              <th className="px-4 py-3">Tags</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {contacts.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-500">
                  Belum ada kontak tersimpan di workspace ini.
                </td>
              </tr>
            ) : (
              contacts.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium">{c.name ?? "Customer"}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.phone_e164}</td>
                  <td className="px-4 py-3 text-xs">{c.source}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{c.tags?.join(", ") || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
