"use client";

import { useEffect, useState } from "react";
import { Bot, Send, UserCheck } from "lucide-react";
import { calculateLeadScore, type LeadSignal } from "@/modules/crm-leads/scoring";

type Message = {
  id: string;
  sender: "customer" | "ai" | "human";
  text: string;
};

type ApiConversation = {
  id: string;
  ai_mode: "auto" | "copilot" | "manual";
  status: "open" | "resolved";
  contacts: {
    name: string | null;
    phone_e164: string;
    leads: Array<{ score: number; status: string; score_reasons: string[] }>;
  } | null;
};

const INITIAL_SIM_MESSAGES: Message[] = [
  {
    id: "m1",
    sender: "customer",
    text: "Halo kak, Glow Serum 30ml ready gak ya? Harganya berapa?",
  },
  {
    id: "m2",
    sender: "ai",
    text: "Halo Kak! Glow Serum 30ml ready (stok 24 pcs) harga Rp129.000. Cocok untuk mencerahkan dan aman untuk kulit sensitif. Mau sekalian saya hitungkan ongkir atau langsung order kak?",
  },
];

export default function InboxPage() {
  const [liveConversations, setLiveConversations] = useState<ApiConversation[]>([]);
  const [selectedConvoId, setSelectedConvoId] = useState<string | null>(null);
  const [aiMode, setAiMode] = useState<"auto" | "copilot" | "manual">("auto");
  const [messages, setMessages] = useState<Message[]>(INITIAL_SIM_MESSAGES);
  const [draft, setDraft] = useState("");
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [leadState, setLeadState] = useState(() =>
    calculateLeadScore(0, [], ["product_inquiry", "price_inquiry", "stock_inquiry"])
  );

  useEffect(() => {
    fetch("/api/v1/inbox")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.conversations?.length > 0) {
          setIsLiveMode(true);
          setLiveConversations(d.conversations);
          const first = d.conversations[0] as ApiConversation;
          setSelectedConvoId(first.id);
          setAiMode(first.ai_mode);
          loadConversationMessages(first.id);
        }
      })
      .catch(() => {});
  }, []);

  async function loadConversationMessages(convoId: string) {
    const res = await fetch(`/api/v1/inbox?conversationId=${encodeURIComponent(convoId)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.messages)) {
      setMessages(
        data.messages.map((m: { id: string; sender_type: string; body: string }) => ({
          id: m.id,
          sender: m.sender_type === "customer" ? "customer" : m.sender_type === "ai" ? "ai" : "human",
          text: m.body ?? "",
        }))
      );
    }
  }

  async function handleModeChange(mode: "auto" | "copilot" | "manual") {
    setAiMode(mode);
    if (isLiveMode && selectedConvoId) {
      await fetch("/api/v1/inbox", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: selectedConvoId, ai_mode: mode }),
      });
    }
  }

  async function handleSendAsHuman(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    const text = draft.trim();

    setAiMode("manual");
    setMessages((prev) => [...prev, { id: String(Date.now()), sender: "human", text }]);
    setDraft("");

    if (isLiveMode && selectedConvoId) {
      await fetch("/api/v1/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: selectedConvoId, body: text }),
      });
    }
  }

  function simulateCustomerCheckoutQuestion() {
    const signals: LeadSignal[] = ["checkout_request"];
    setLeadState((prev) => calculateLeadScore(prev.score, prev.reasons, signals));
    setMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        sender: "customer",
        text: "Oke kak, aku mau checkout 1 botol ya, kirim link pembayarannya.",
      },
    ]);
  }

  const activeLive = liveConversations.find((c) => c.id === selectedConvoId);
  const activeLead = activeLive?.contacts?.leads?.[0];

  return (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-4 min-h-[calc(100vh-8rem)]">
      {/* Column 1: Conversation List */}
      <section className="lg:col-span-3 rounded-xl bg-white border border-slate-200 p-4 flex flex-col">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm">Percakapan</h2>
          <span className="text-[10px] rounded bg-slate-100 px-2 py-0.5 text-slate-600">
            {isLiveMode ? "LIVE DB" : "SIMULATOR"}
          </span>
        </div>

        <div className="mt-3 space-y-2 flex-1">
          {isLiveMode ? (
            liveConversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedConvoId(c.id);
                  setAiMode(c.ai_mode);
                  loadConversationMessages(c.id);
                }}
                className={`w-full text-left rounded-lg border p-3 transition ${
                  c.id === selectedConvoId
                    ? "border-growthGreen/50 bg-mintHighlight/30"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <p className="font-semibold text-sm">{c.contacts?.name ?? c.contacts?.phone_e164 ?? "Customer"}</p>
                <p className="text-xs text-slate-500 mt-0.5">Mode: {c.ai_mode}</p>
              </button>
            ))
          ) : (
            <div className="rounded-lg border border-growthGreen/40 bg-mintHighlight/30 p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">Nadia Putri</span>
                <span className="text-[11px] font-bold uppercase text-growthGreen">
                  {leadState.temperature}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 truncate">
                {messages[messages.length - 1]?.text}
              </p>
            </div>
          )}
        </div>

        {!isLiveMode && (
          <button
            type="button"
            onClick={simulateCustomerCheckoutQuestion}
            className="mt-4 rounded-lg border border-slate-300 py-2 px-3 text-xs font-semibold hover:bg-slate-50"
          >
            + Simulasi Customer Minta Checkout
          </button>
        )}
      </section>

      {/* Column 2: Chat Panel */}
      <section className="lg:col-span-6 rounded-xl bg-white border border-slate-200 flex flex-col overflow-hidden min-h-[420px]">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-bold text-sm">
              {activeLive?.contacts?.name ?? "Nadia Putri (+62 812-xxxx-xxxx)"}
            </p>
            <p className="text-xs text-slate-500">Mode: {aiMode.toUpperCase()}</p>
          </div>
          <div className="flex items-center gap-1.5">
            {(["auto", "copilot", "manual"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleModeChange(mode)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition ${
                  aiMode === mode
                    ? "bg-emeraldDeep text-mintHighlight"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {mode === "manual" ? "Human Takeover" : mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-softWhite">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[82%] rounded-xl p-3 text-sm ${
                m.sender === "customer"
                  ? "bg-white border border-slate-200 text-emeraldDeep"
                  : m.sender === "ai"
                    ? "bg-emeraldDeep text-white ml-auto"
                    : "bg-growthGreen text-white ml-auto"
              }`}
            >
              <p className="text-[10px] uppercase tracking-wider opacity-70 mb-1 flex items-center gap-1">
                {m.sender === "ai" && <Bot className="w-3 h-3" />}
                {m.sender === "human" && <UserCheck className="w-3 h-3" />}
                {m.sender}
              </p>
              <p>{m.text}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendAsHuman} className="p-3 border-t border-slate-200 flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Balas manual sebagai admin (otomatis mengaktifkan Human Takeover)..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-growthGreen"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-growthGreen px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Send className="w-4 h-4" />
            Kirim
          </button>
        </form>
      </section>

      {/* Column 3: Customer & Lead Intelligence */}
      <section className="lg:col-span-3 rounded-xl bg-white border border-slate-200 p-4 space-y-4">
        <div>
          <h3 className="font-bold text-sm">Lead Scoring</h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-growthGreen">
              {activeLead?.score ?? leadState.score}
            </span>
            <span className="text-xs text-slate-500">
              / 100 ({(activeLead?.status ?? leadState.temperature).toUpperCase()})
            </span>
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase">Alasan Skor</p>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-700 list-disc pl-4">
            {(activeLead?.score_reasons ?? leadState.reasons).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
