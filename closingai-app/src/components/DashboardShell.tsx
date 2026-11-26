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
  Users,
  UserSquare2,
  X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/inbox", label: "AI Inbox", icon: Inbox },
  { href: "/dashboard/contacts", label: "Contacts", icon: Contact },
  { href: "/dashboard/leads", label: "Leads Pipeline", icon: Users },
  { href: "/dashboard/orders", label: "Orders", icon: ShoppingBag },
  { href: "/dashboard/products", label: "Products", icon: Package },
  { href: "/dashboard/ai-playground", label: "AI Playground", icon: Bot },
  { href: "/dashboard/knowledge", label: "Knowledge Base", icon: BookOpen },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/whatsapp", label: "WhatsApp", icon: MessageCircle },
  { href: "/dashboard/team", label: "Team", icon: UserSquare2 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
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
      // Ignore if Supabase env is not configured in local UI preview.
    }
    router.push("/login");
    router.refresh();
  }

  const navContent = (
    <>
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-white">
          <span className="h-7 w-7 rounded-md bg-mintHighlight text-emeraldDeep flex items-center justify-center text-xs font-bold">
            C
          </span>
          <span>ClosingAI</span>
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

      <div className="px-4 py-3 border-b border-white/10">
        <p className="text-[11px] uppercase tracking-wider text-slate-400">Workspace</p>
        <p className="text-sm font-semibold truncate mt-0.5 text-white">ClosingAI Store</p>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                active
                  ? "bg-white/15 text-white font-semibold"
                  : "text-slate-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              <item.icon className="w-4 h-4 text-mintHighlight shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 text-xs text-slate-300 flex items-center justify-between">
        <div>
          <p className="font-semibold text-white">SaaS Multi-Tenant</p>
          <p className="mt-0.5 text-slate-400">Meta Cloud API Ready</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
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
      {/* Desktop Deep Emerald Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-emeraldDeep text-white shrink-0">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-emeraldDeep text-white flex flex-col z-10">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1.5 rounded-lg border border-slate-200 text-emeraldDeep"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-bold text-emeraldDeep md:hidden">ClosingAI</span>
            <span className="hidden md:inline text-sm text-slate-500">
              AI Sales Assistant Workspace
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mintHighlight text-growthGreen px-3 py-1 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-growthGreen" />
              AI Online
            </span>
            <Link
              href="/dashboard/inbox"
              className="rounded-lg bg-emeraldDeep px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Buka Inbox
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
