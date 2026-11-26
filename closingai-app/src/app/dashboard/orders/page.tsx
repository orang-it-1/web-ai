"use client";

import { useEffect, useState } from "react";

type OrderItem = {
  id: string;
  order_number: string;
  total_idr: number;
  payment_status: string;
  order_status: string;
  attribution_source: string;
  created_at: string;
  contacts: { name: string | null; phone_e164: string } | null;
};

type ContactOption = {
  id: string;
  name: string | null;
  phone_e164: string;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [contacts, setContacts] = useState<ContactOption[]>([]);
  const [contactId, setContactId] = useState("");
  const [totalIdr, setTotalIdr] = useState("129000");
  const [attributionSource, setAttributionSource] = useState("ai_assisted");
  const [paymentStatus, setPaymentStatus] = useState("paid");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/orders").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/v1/contacts").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([ordersData, contactsData]) => {
        if (ordersData?.orders) setOrders(ordersData.orders);
        if (contactsData?.contacts) {
          setContacts(contactsData.contacts);
          if (contactsData.contacts[0]) setContactId(contactsData.contacts[0].id);
        }
      })
      .catch(() => {});
  }, []);

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!contactId) {
      setFeedback("Tambahkan kontak terlebih dahulu sebelum mencatat order.");
      return;
    }

    const res = await fetch("/api/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contactId,
        totalIdr: Number(totalIdr),
        attributionSource,
        paymentStatus,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error ?? "Gagal mencatat order.");
      return;
    }
    setOrders((prev) => [data.order, ...prev]);
    setFeedback(`Order ${data.order.order_number} berhasil dicatat.`);
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Orders &amp; Revenue Attribution</h1>
        <p className="text-sm text-slate-600">
          Catat order dari percakapan WhatsApp dan bedakan sumber assisted AI vs human.
        </p>
      </div>

      <form
        onSubmit={handleCreateOrder}
        className="rounded-xl bg-white border border-slate-200 p-5 grid sm:grid-cols-5 gap-3 items-end"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Customer</label>
          <select
            value={contactId}
            onChange={(e) => setContactId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            {contacts.length === 0 ? (
              <option value="">Belum ada kontak</option>
            ) : (
              contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name ?? c.phone_e164}
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Total (Rp)</label>
          <input
            type="number"
            min={0}
            required
            value={totalIdr}
            onChange={(e) => setTotalIdr(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Attribution</label>
          <select
            value={attributionSource}
            onChange={(e) => setAttributionSource(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="ai_assisted">AI Assisted</option>
            <option value="human_assisted">Human Assisted</option>
            <option value="follow_up">Follow-up</option>
            <option value="direct">Direct</option>
          </select>
        </div>
        <div className="flex gap-2">
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="rounded-lg border border-slate-300 px-2 py-2 text-xs bg-white"
          >
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
          </select>
          <button
            type="submit"
            className="flex-1 rounded-lg bg-growthGreen px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Catat
          </button>
        </div>
      </form>

      {feedback && <p className="text-xs font-medium text-growthGreen">{feedback}</p>}

      <div className="rounded-xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Attribution</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">
                  Belum ada transaksi tercatat di workspace ini.
                </td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{o.order_number}</td>
                  <td className="px-4 py-3">{o.contacts?.name ?? o.contacts?.phone_e164 ?? "—"}</td>
                  <td className="px-4 py-3 font-semibold">Rp{o.total_idr.toLocaleString("id-ID")}</td>
                  <td className="px-4 py-3 text-xs uppercase">{o.payment_status}</td>
                  <td className="px-4 py-3 text-xs">{o.attribution_source}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
