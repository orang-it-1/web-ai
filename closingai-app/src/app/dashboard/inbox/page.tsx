"use client";

import { useEffect, useState } from "react";
import { Bot, Search, Send, UserCheck } from "lucide-react";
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
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "auto" | "manual">("all");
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

  const filteredConvos = liveConversations.filter((c) => {
    const matchesSearch =
      !search.trim() ||
      (c.contacts?.name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (c.contacts?.phone_e164 ?? "").includes(search);
    const matchesMode = filterMode === "all" || c.ai_mode === filterMode;
    return matchesSearch && matchesMode;
  });

  const activeLive = liveConversations.find((c) => c.id === selectedConvoId);
  const activeLead = activeLive?.contacts?.leads?.[0];
  const displayScore = activeLead?.score ?? leadState.score;
  const displayTemp = (activeLead?.status ?? leadState.temperature).toUpperCase();
  const displayReasons = activeLead?.score_reasons ?? leadState.reasons;

  return (
    <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-4 min-h-[calc(100vh-8.5rem)]">
      {/* Column 1: Conversation List */}
      <section className="lg:col-span-3 rounded-2xl bg-white border border-slate-200/90 p-4 flex flex-col shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-sm">Percakapan</h2>
          <span className="text-[10px] font-bold rounded-full bg-mintHighlight text-growthGreen px-2.5 py-0.5">
            {isLiveMode ? "LIVE DB" : "SIMULATOR"}
          </span>
        </div>

        <div className="relative mb-2.5">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama / nomor..."
            className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-growthGreen"
          />
        </div>

        <div className="flex gap-1 mb-3">
          {(["all", "auto", "manual"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilterMode(f)}
              className={`flex-1 rounded-md py-1 text-[11px] font-semibold capitalize ${
                filterMode === f
                  ? "bg-emeraldDeep text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-2 flex-1 overflow-y-auto">
          {isLiveMode ? (
            filteredConvos.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedConvoId(c.id);
                  setAiMode(c.ai_mode);
                  loadConversationMessages(c.id);
                }}
                className={`w-full text-left rounded-xl border p-3 transition ${
                  c.id === selectedConvoId
                    ? "border-growthGreen/50 bg-mintHighlight/35"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm truncate">
                    {c.contacts?.name ?? c.contacts?.phone_e164 ?? "Customer"}
                  </p>
                  <span className="text-[10px] uppercase font-bold text-growthGreen">
                    {c.ai_mode}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 font-mono truncate">
                  {c.contacts?.phone_e164}
                </p>
              </button>
            ))
          ) : (
            <div className="rounded-xl border border-growthGreen/40 bg-mintHighlight/35 p-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">Nadia Putri</span>
                <span className="text-[10px] font-bold uppercase bg-white text-growthGreen px-2 py-0.5 rounded-full">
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
            className="mt-4 rounded-xl border border-slate-300 py-2 px-3 text-xs font-semibold hover:bg-slate-50 transition"
          >
            + Simulasi Customer Minta Checkout
          </button>
        )}
      </section>

      {/* Column 2: Chat Panel */}
      <section className="lg:col-span-6 rounded-2xl bg-white border border-slate-200/90 flex flex-col overflow-hidden min-h-[460px] shadow-sm">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-full bg-emeraldDeep text-mintHighlight flex items-center justify-center text-xs font-bold">
              {(activeLive?.contacts?.name ?? "NP").slice(0, 2).toUpperCase()}
            </span>
            <div>
              <p className="font-bold text-sm">
                {activeLive?.contacts?.name ?? "Nadia Putri"}
              </p>
              <p className="text-[11px] text-slate-500 font-mono">
                {activeLive?.contacts?.phone_e164 ?? "+62 812-xxxx-xxxx"} · Mode{" "}
                <strong className="text-growthGreen">{aiMode.toUpperCase()}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {(["auto", "copilot", "manual"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleModeChange(mode)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                  aiMode === mode
                    ? "bg-emeraldDeep text-mintHighlight shadow-sm"
                    : "text-slate-600 hover:text-emeraldDeep"
                }`}
              >
                {mode === "manual" ? "Take Over" : mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 p-5 space-y-3 overflow-y-auto bg-softWhite">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[82%] rounded-2xl p-3.5 text-sm shadow-sm ${
                m.sender === "customer"
                  ? "bg-white border border-slate-200 text-emeraldDeep rounded-tl-sm"
                  : m.sender === "ai"
                    ? "bg-emeraldDeep text-white ml-auto rounded-tr-sm"
                    : "bg-growthGreen text-white ml-auto rounded-tr-sm"
              }`}
            >
              <p className="text-[10px] uppercase tracking-wider opacity-75 mb-1 flex items-center gap-1 font-semibold">
                {m.sender === "ai" && <Bot className="w-3 h-3 text-mintHighlight" />}
                {m.sender === "human" && <UserCheck className="w-3 h-3 text-mintHighlight" />}
                {m.sender === "human" ? "Admin (Human Takeover)" : m.sender}
              </p>
              <p className="leading-relaxed">{m.text}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendAsHuman} className="p-3.5 border-t border-slate-200 bg-white flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Balas manual sebagai admin (AI otomatis jeda)..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-growthGreen"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-growthGreen px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
          >
            <Send className="w-4 h-4" />
            Kirim
          </button>
        </form>
      </section>

      {/* Column 3: Customer & Lead Intelligence */}
      <section className="lg:col-span-3 rounded-2xl bg-white border border-slate-200/90 p-5 space-y-5 shadow-sm">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Lead Intelligence
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-4xl font-bold text-growthGreen">{displayScore}</span>
            <span className="rounded-full bg-mintHighlight text-growthGreen px-2.5 py-1 text-xs font-bold">
              {displayTemp}
            </span>
          </div>
          <div className="mt-2.5 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-growthGreen rounded-full transition-all"
              style={{ width: `${displayScore}%` }}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Sinyal &amp; Alasan Skor
          </p>
          <ul className="mt-3 space-y-2 text-xs text-slate-700">
            {displayReasons.map((r) => (
              <li key={r} className="rounded-lg bg-softWhite border border-slate-200/70 px-3 py-2">
                {r}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
