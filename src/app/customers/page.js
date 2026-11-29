"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/customers")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setCustomers(d?.customers || []));
  }, []);

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (c.name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q)
    );
  });

  return (
    <AdminShell title="Registered Customers" subtitle="Client Directory">
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="tabular-nums text-sm text-[#6B7280]">
          {filtered.length} registered accounts
        </p>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#111827]">
                  {c.name || "Unnamed"}
                </p>
                <p className="truncate text-xs text-[#6B7280]">{c.email}</p>
              </div>
              <Badge variant={c.role === "ADMIN" ? "brand" : "secondary"}>{c.role}</Badge>
            </div>
            <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-2 text-xs text-[#6B7280]">
              <span className="tabular-nums">{c.orderCount} orders</span>
              <span className="tabular-nums font-semibold text-[#111827]">
                {formatPrice(c.totalSpend)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white shadow-2xs md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            <tr>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5 text-right">Orders</th>
              <th className="px-5 py-3.5 text-right">Total Spend</th>
              <th className="px-5 py-3.5 text-right">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {filtered.map((c) => (
              <tr key={c.id} className="transition hover:bg-[#F9FAFB]">
                <td className="px-5 py-4">
                  <p className="font-semibold text-[#111827]">{c.name || "Unnamed"}</p>
                  <p className="text-xs text-[#6B7280]">{c.email}</p>
                </td>
                <td className="px-5 py-4">
                  <Badge variant={c.role === "ADMIN" ? "brand" : "secondary"}>
                    {c.role}
                  </Badge>
                </td>
                <td className="tabular-nums px-5 py-4 text-right font-medium text-[#374151]">
                  {c.orderCount}
                </td>
                <td className="tabular-nums px-5 py-4 text-right font-semibold text-[#111827]">
                  {formatPrice(c.totalSpend)}
                </td>
                <td className="px-5 py-4 text-right text-xs text-[#6B7280]">
                  {new Date(c.createdAt).toLocaleDateString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
