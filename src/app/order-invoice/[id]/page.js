"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export default function AdminOrderInvoicePage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (id) {
      fetch(`/api/orders/${id}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => setOrder(d?.order || null));
    }
  }, [id]);

  if (!order) return <div className="p-10 text-sm">Loading shipping label & invoice...</div>;

  return (
    <div className="mx-auto max-w-3xl p-8">
      <div className="no-print mb-6 flex justify-end">
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print Shipping Label / Invoice
        </Button>
      </div>

      <div className="border bg-white p-8">
        <div className="flex justify-between border-b pb-6">
          <div>
            <p className="font-display text-xl font-semibold tracking-[0.2em]">ATELIER NOIR</p>
            <p className="mt-1 text-xs text-neutral-500">Shipping Label & Tax Invoice</p>
          </div>
          <div className="text-right text-xs">
            <p className="font-bold">#{order.orderNumber}</p>
            <p>{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
            <p className="mt-1 uppercase">
              {order.paymentMethod} &middot; {order.paymentStatus}
            </p>
          </div>
        </div>

        <div className="my-6 text-xs">
          <p className="mb-1 font-semibold uppercase">Ship To:</p>
          <p className="font-medium">{order.addressSnapshot?.fullName}</p>
          <p>{order.addressSnapshot?.line1}</p>
          <p>
            {order.addressSnapshot?.city}, {order.addressSnapshot?.state} -{" "}
            {order.addressSnapshot?.postalCode}
          </p>
          <p>Phone: {order.addressSnapshot?.phone}</p>
          {order.gstRequested && <p className="mt-2">GSTIN: {order.gstNumber}</p>}
        </div>

        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-y bg-neutral-50 uppercase">
              <th className="py-2">Item</th>
              <th className="py-2">Variant</th>
              <th className="py-2">Qty</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-2.5">{item.productName}</td>
                <td className="py-2.5">
                  {item.size} / {item.colorName}
                </td>
                <td className="py-2.5">{item.quantity}</td>
                <td className="py-2.5 text-right">{formatPrice(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 ml-auto max-w-xs space-y-1 text-xs">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <span>Discount</span>
              <span>-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>{order.shippingFee === 0 ? "FREE" : formatPrice(order.shippingFee)}</span>
          </div>
          <div className="flex justify-between">
            <span>GST (12%)</span>
            <span>{formatPrice(order.tax)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 text-sm font-bold">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
