import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-helpers";
import { sendEmail } from "@/lib/mailer";
import {
  orderShippedTemplate,
  orderDeliveredTemplate,
  returnStatusTemplate,
} from "@/lib/email-templates";

export async function GET(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const paymentMethod = searchParams.get("paymentMethod");

  const where = {};
  if (status && status !== "ALL") where.orderStatus = status;
  if (paymentMethod && paymentMethod !== "ALL") where.paymentMethod = paymentMethod;

  const orders = await prisma.order.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

export async function PATCH(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { orderId, orderStatus, courierName, trackingId, returnStatus, paymentStatus } =
      await req.json();

    if (!orderId) {
      return NextResponse.json({ error: "orderId is required." }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const data = {};
    if (orderStatus) data.orderStatus = orderStatus;
    if (courierName !== undefined) data.courierName = courierName;
    if (trackingId !== undefined) data.trackingId = trackingId;
    if (returnStatus) data.returnStatus = returnStatus;
    if (paymentStatus) data.paymentStatus = paymentStatus;

    const updated = await prisma.order.update({
      where: { id: orderId },
      data,
      include: { user: { select: { name: true, email: true } }, items: true },
    });

    if (existing.user?.email) {
      try {
        if (orderStatus && orderStatus !== existing.orderStatus) {
          if (orderStatus === "SHIPPED") {
            await sendEmail({
              to: existing.user.email,
              subject: `Order Shipped #${updated.orderNumber} — ATELIER NOIR`,
              html: orderShippedTemplate({ order: updated, userName: existing.user.name }),
            });
          } else if (orderStatus === "DELIVERED") {
            await sendEmail({
              to: existing.user.email,
              subject: `Order Delivered #${updated.orderNumber} — ATELIER NOIR`,
              html: orderDeliveredTemplate({ order: updated, userName: existing.user.name }),
            });
          }
        }
        if (returnStatus && returnStatus !== existing.returnStatus && returnStatus !== "NONE") {
          await sendEmail({
            to: existing.user.email,
            subject: `Return Update #${updated.orderNumber} — ATELIER NOIR`,
            html: returnStatusTemplate({ order: updated, userName: existing.user.name }),
          });
        }
      } catch (mailError) {
        console.error("Order status email failed:", mailError);
      }
    }

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("PATCH /api/orders error:", error);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
