"use client";

import { useEffect, useState } from "react";

type MemberItem = {
  id: string;
  role: string;
  profiles: { id: string; full_name: string | null; email: string } | null;
};

export default function TeamPage() {
  const [members, setMembers] = useState<MemberItem[]>([]);

  useEffect(() => {
    fetch("/api/v1/team")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.members) setMembers(d.members);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Team &amp; Permissions</h1>
        <p className="text-sm text-slate-600">
          Hak akses (Owner, Admin, Sales, Support, Analyst) divalidasi di server dan RLS database.
        </p>
      </div>

      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {members.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-xs text-slate-500">
                  Login ke workspace untuk melihat daftar anggota tim.
                </td>
              </tr>
            ) : (
              members.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-medium">{m.profiles?.full_name || "Member"}</td>
                  <td className="px-4 py-3 text-slate-600">{m.profiles?.email ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-mintHighlight text-growthGreen px-2.5 py-0.5 text-xs font-bold uppercase">
                      {m.role}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
