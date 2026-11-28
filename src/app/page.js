"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  TrendingUp,
  IndianRupee,
  ShoppingBag,
  BarChart3,
  Calendar,
} from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

const STATUS_BADGE = {
  PLACED: "brand",
  PACKED: "warning",
  SHIPPED: "brand",
  OUT_FOR_DELIVERY: "warning",
  DELIVERED: "success",
  CANCELLED: "danger",
};

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d));
  }, []);

  if (!data) {
    return (
      <AdminShell title="Dashboard Overview" subtitle="Analytics">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border bg-white p-5" />
          ))}
        </div>
      </AdminShell>
    );
  }

  const maxChart = Math.max(...data.salesChart.map((d) => d.revenue), 1);
  const aov =
    data.kpis.totalOrders > 0
      ? Math.round(data.kpis.totalRevenue / data.kpis.totalOrders)
      : 0;

  return (
    <AdminShell title="Dashboard Overview" subtitle="Live Store Metrics">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B7280]">Total Revenue</span>
            <span className="rounded-lg bg-[#EEF2FF] p-2 text-[#4F46E5]">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-[#111827]">
            {formatPrice(data.kpis.totalRevenue)}
          </p>
          <div className="mt-2">
            <Badge variant="success">Lifetime</Badge>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B7280]">Total Orders</span>
            <span className="rounded-lg bg-[#ECFDF5] p-2 text-[#047857]">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-[#111827]">
            {data.kpis.totalOrders}
          </p>
          <div className="mt-2">
            <Badge variant="secondary">Active & Completed</Badge>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B7280]">Avg. Order Value</span>
            <span className="rounded-lg bg-[#FFFBEB] p-2 text-[#B45309]">
              <BarChart3 className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-[#111827]">
            {formatPrice(aov)}
          </p>
          <div className="mt-2">
            <Badge variant="brand">Per Checkout</Badge>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#6B7280]">This Month</span>
            <span className="rounded-lg bg-[#F3F4F6] p-2 text-[#111827]">
              <Calendar className="h-4 w-4" />
            </span>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-[#111827]">
            {formatPrice(data.kpis.monthRevenue)}
          </p>
          <div className="mt-2 text-xs text-[#6B7280]">
            Today:{" "}
            <span className="tabular-nums font-semibold text-[#111827]">
              {formatPrice(data.kpis.todayRevenue)}
            </span>
          </div>
        </div>
      </div>

      {/* Chart & Top Products */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs lg:col-span-7">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">
                7-Day Sales Performance
              </h2>
              <p className="text-xs text-[#6B7280]">Daily gross revenue in INR</p>
            </div>
            <TrendingUp className="h-4 w-4 text-[#4F46E5]" />
          </div>
          <div className="flex h-52 items-end gap-3">
            {data.salesChart.map((day) => {
              const heightPct = Math.max(6, Math.round((day.revenue / maxChart) * 100));
              return (
                <div key={day.label} className="flex flex-1 flex-col items-center gap-2">
                  <span className="tabular-nums text-[11px] font-medium text-[#6B7280]">
                    {day.revenue > 0 ? `₹${Math.round(day.revenue / 1000)}k` : "0"}
                  </span>
                  <div className="flex h-36 w-full items-end overflow-hidden rounded-lg bg-[#F3F4F6]">
                    <div
                      className="w-full rounded-t-md bg-[#4F46E5] transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#6B7280]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs lg:col-span-5">
          <h2 className="mb-4 text-base font-semibold text-[#111827]">
            Top-Selling Products
          </h2>
          {data.topProducts.length === 0 ? (
            <p className="text-sm text-[#6B7280]">No sales recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#E5E7EB] text-sm">
              {data.topProducts.map((item) => (
                <div key={item.name} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-[#111827]">{item.name}</p>
                    <p className="tabular-nums text-xs text-[#6B7280]">
                      {item.unitsSold} units sold
                    </p>
                  </div>
                  <span className="tabular-nums font-semibold text-[#111827]">
                    {formatPrice(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Low Stock & Recent Orders */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs lg:col-span-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#111827]">
            <AlertTriangle className="h-4 w-4 text-[#B45309]" /> Low-Stock Alerts (&le; 5)
          </h2>
          <div className="divide-y divide-[#E5E7EB] text-sm">
            {data.lowStockVariants.map((v) => (
              <div key={v.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-[#111827]">{v.product?.name}</p>
                  <p className="text-xs text-[#6B7280]">
                    {v.size} / {v.colorName} ({v.sku})
                  </p>
                </div>
                <Badge variant={v.stock === 0 ? "danger" : "warning"}>
                  <span className="tabular-nums">{v.stock}</span> left
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 shadow-2xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111827]">Recent Orders</h2>
            <Link href="/orders" className="text-xs font-semibold text-[#4F46E5] hover:underline">
              View all orders &rarr;
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E7EB] text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  <th className="pb-3">Order</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {data.recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3 font-semibold text-[#111827]">#{o.orderNumber}</td>
                    <td className="py-3 text-[#4B5563]">{o.user?.name || o.user?.email}</td>
                    <td className="py-3">
                      <Badge variant={STATUS_BADGE[o.orderStatus] || "secondary"}>
                        {o.orderStatus.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="tabular-nums py-3 text-right font-semibold text-[#111827]">
                      {formatPrice(o.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
