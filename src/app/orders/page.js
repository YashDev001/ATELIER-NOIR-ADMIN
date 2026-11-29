"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Printer, Search, SlidersHorizontal } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { formatPrice } from "@/lib/utils";
import { Select, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

const STATUS_TABS = ["ALL", "PLACED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"];

const STATUS_VARIANT = {
  PLACED: "brand",
  PACKED: "warning",
  SHIPPED: "brand",
  OUT_FOR_DELIVERY: "warning",
  DELIVERED: "success",
  CANCELLED: "danger",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [editingOrder, setEditingOrder] = useState(null);
  const [updateForm, setUpdateForm] = useState({
    orderStatus: "PLACED",
    courierName: "",
    trackingId: "",
    returnStatus: "NONE",
  });

  const loadOrders = async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (paymentFilter !== "ALL") params.set("paymentMethod", paymentFilter);

    const res = await fetch(`/api/orders?${params.toString()}`);
    if (res.ok) setOrders((await res.json()).orders || []);
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, paymentFilter]);

  const openOrderModal = (o) => {
    setEditingOrder(o);
    setUpdateForm({
      orderStatus: o.orderStatus,
      courierName: o.courierName || "",
      trackingId: o.trackingId || "",
      returnStatus: o.returnStatus,
    });
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: editingOrder.id, ...updateForm }),
    });
    if (res.ok) {
      setEditingOrder(null);
      loadOrders();
    }
  };

  const visibleOrders = orders.filter((o) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      (o.user?.name || "").toLowerCase().includes(q) ||
      (o.user?.email || "").toLowerCase().includes(q)
    );
  });

  return (
    <AdminShell title="Orders & Fulfillment" subtitle="Bookings & Returns">
      {/* Top Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab
                  ? "bg-[#111827] text-white"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # or customer..."
              className="pl-9"
            />
          </div>

          <Select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="w-40"
          >
            <option value="ALL">All Payments</option>
            <option value="RAZORPAY">RAZORPAY</option>
            <option value="COD">COD</option>
          </Select>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {visibleOrders.map((o) => (
          <div
            key={o.id}
            className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-2xs space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-[#111827]">#{o.orderNumber}</p>
                <p className="text-xs text-[#6B7280]">
                  {o.user?.name || "Customer"} &middot;{" "}
                  {new Date(o.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
              <span className="tabular-nums text-sm font-bold text-[#111827]">
                {formatPrice(o.total)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={STATUS_VARIANT[o.orderStatus] || "secondary"}>
                {o.orderStatus.replace(/_/g, " ")}
              </Badge>
              <Badge variant="secondary">
                {o.paymentMethod} ({o.paymentStatus})
              </Badge>
              {o.returnStatus !== "NONE" && (
                <Badge variant="warning">Return: {o.returnStatus}</Badge>
              )}
            </div>
            <div className="flex items-center gap-2 border-t border-[#E5E7EB] pt-3">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => openOrderModal(o)}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Manage Order
              </Button>
              <Link
                href={`/order-invoice/${o.id}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#374151]"
              >
                <Printer className="h-3.5 w-3.5" /> Invoice
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white shadow-2xs md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 border-b border-[#E5E7EB] bg-[#F9FAFB] text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            <tr>
              <th className="px-5 py-3.5">Order</th>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Payment</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Return</th>
              <th className="px-5 py-3.5 text-right">Total</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {visibleOrders.map((o) => (
              <tr key={o.id} className="transition hover:bg-[#F9FAFB]">
                <td className="px-5 py-4">
                  <p className="font-semibold text-[#111827]">#{o.orderNumber}</p>
                  <p className="text-xs text-[#6B7280]">
                    {new Date(o.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-medium text-[#111827]">{o.user?.name || "Customer"}</p>
                  <p className="text-xs text-[#6B7280]">{o.user?.email}</p>
                </td>
                <td className="px-5 py-4 text-xs text-[#4B5563]">
                  <span className="font-medium text-[#111827]">{o.paymentMethod}</span> &middot;{" "}
                  {o.paymentStatus}
                </td>
                <td className="px-5 py-4">
                  <Badge variant={STATUS_VARIANT[o.orderStatus] || "secondary"}>
                    {o.orderStatus.replace(/_/g, " ")}
                  </Badge>
                </td>
                <td className="px-5 py-4">
                  {o.returnStatus !== "NONE" ? (
                    <Badge variant="warning">{o.returnStatus}</Badge>
                  ) : (
                    <span className="text-xs text-[#9CA3AF]">—</span>
                  )}
                </td>
                <td className="tabular-nums px-5 py-4 text-right font-semibold text-[#111827]">
                  {formatPrice(o.total)}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => openOrderModal(o)}>
                      <SlidersHorizontal className="h-3.5 w-3.5" /> Manage
                    </Button>
                    <Link
                      href={`/order-invoice/${o.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#4B5563] transition hover:border-[#4F46E5] hover:text-[#4F46E5]"
                      title="Print Shipping Label / Invoice"
                    >
                      <Printer className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={Boolean(editingOrder)}
        onClose={() => setEditingOrder(null)}
        title={`Manage Order #${editingOrder?.orderNumber}`}
        subtitle="Status updates automatically notify the buyer via email."
      >
        <form onSubmit={handleUpdateOrder} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#374151]">
              Order Status
            </label>
            <Select
              value={updateForm.orderStatus}
              onChange={(e) => setUpdateForm({ ...updateForm, orderStatus: e.target.value })}
            >
              <option value="PLACED">PLACED</option>
              <option value="PACKED">PACKED</option>
              <option value="SHIPPED">SHIPPED (Sends Email)</option>
              <option value="OUT_FOR_DELIVERY">OUT FOR DELIVERY</option>
              <option value="DELIVERED">DELIVERED (Sends Email)</option>
              <option value="CANCELLED">CANCELLED</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Courier Partner
              </label>
              <Input
                placeholder="BlueDart / Delhivery"
                value={updateForm.courierName}
                onChange={(e) => setUpdateForm({ ...updateForm, courierName: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#374151]">
                Tracking ID
              </label>
              <Input
                placeholder="TRK-982341"
                value={updateForm.trackingId}
                onChange={(e) => setUpdateForm({ ...updateForm, trackingId: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#374151]">
              Return / Refund Status
            </label>
            <Select
              value={updateForm.returnStatus}
              onChange={(e) => setUpdateForm({ ...updateForm, returnStatus: e.target.value })}
            >
              <option value="NONE">NONE</option>
              <option value="REQUESTED">REQUESTED</option>
              <option value="APPROVED">APPROVED (Sends Email)</option>
              <option value="REJECTED">REJECTED (Sends Email)</option>
              <option value="REFUNDED">REFUNDED (Sends Email)</option>
            </Select>
          </div>

          {editingOrder?.returnReason && (
            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#B45309]">
              <strong>Return Reason:</strong> {editingOrder.returnReason}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-[#E5E7EB] pt-4">
            <Button type="button" variant="outline" onClick={() => setEditingOrder(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand">
              Save & Notify Customer
            </Button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
