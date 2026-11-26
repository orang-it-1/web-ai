"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  BookOpen,
  Bot,
  Contact,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  Users,
  UserSquare2,
  X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const NAV_GROUPS = [
  {
    title: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/inbox", label: "AI Inbox", icon: Inbox },
      { href: "/dashboard/contacts", label: "Contacts", icon: Contact },
      { href: "/dashboard/leads", label: "Leads Pipeline", icon: Users },
      { href: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
    ],
  },
  {
    title: "Sales AI",
    items: [
      { href: "/dashboard/products", label: "Products", icon: Package },
      { href: "/dashboard/knowledge", label: "Knowledge Base", icon: BookOpen },
      { href: "/dashboard/ai-playground", label: "AI Playground", icon: Bot },
    ],
  },
  {
    title: "Insights & Settings",
    items: [
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
      { href: "/dashboard/whatsapp", label: "WhatsApp", icon: MessageCircle },
      { href: "/dashboard/team", label: "Team", icon: UserSquare2 },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if Supabase env is not configured in local preview.
    }
    router.push("/login");
    router.refresh();
  }

  const navContent = (
    <>
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-white tracking-tight">
          <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-mintHighlight to-emerald-400 text-emeraldDeep flex items-center justify-center text-sm font-extrabold shadow-sm">
            C
          </span>
          <span className="text-base">ClosingAI</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="md:hidden text-slate-300 hover:text-white"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3.5 border-b border-white/10 bg-white/[0.03]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-200/60">
            Active Workspace
          </span>
          <span className="rounded-full bg-mintHighlight/15 text-mintHighlight px-2 py-0.5 text-[10px] font-semibold">
            SaaS
          </span>
        </div>
        <p className="text-sm font-semibold truncate mt-1 text-white">ClosingAI Store</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-100/45">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all ${
                      active
                        ? "bg-mintHighlight text-emeraldDeep font-semibold shadow-sm"
                        : "text-slate-200/90 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <item.icon
                      className={`w-4 h-4 shrink-0 transition ${
                        active ? "text-growthGreen" : "text-mintHighlight/80 group-hover:text-mintHighlight"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 bg-black/20 text-xs text-slate-300 flex items-center justify-between">
        <div>
          <p className="font-semibold text-white">PT Nafdi Global</p>
          <p className="mt-0.5 text-[11px] text-emerald-200/60">Cloud API Ready</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition"
          title="Keluar"
          aria-label="Keluar"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-softWhite text-emeraldDeep">
      <aside className="hidden md:flex w-64 flex-col bg-emeraldDeep text-white shrink-0 border-r border-emerald-950">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] bg-emeraldDeep text-white flex flex-col z-10 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 md:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-lg border border-slate-200 text-emeraldDeep hover:bg-slate-50"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-emeraldDeep md:hidden">ClosingAI</span>
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-emeraldDeep">Workspace Console</span>
              <span>·</span>
              <span>AI Sales Automation &amp; WhatsApp CRM</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mintHighlight/80 border border-growthGreen/20 text-growthGreen px-3 py-1 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-growthGreen animate-pulse" />
              AI Online
            </span>
            <Link
              href="/dashboard/ai-playground"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-growthGreen" />
              Test AI
            </Link>
            <Link
              href="/dashboard/inbox"
              className="rounded-lg bg-emeraldDeep px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 shadow-sm transition"
            >
              Buka Inbox
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
