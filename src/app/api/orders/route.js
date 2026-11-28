import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import SiteSettings from "@/models/SiteSettings";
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

  await connectDB();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const paymentMethod = searchParams.get("paymentMethod");

  const filter = {};
  if (status && status !== "ALL") filter.orderStatus = status;
  if (paymentMethod && paymentMethod !== "ALL") filter.paymentMethod = paymentMethod;

  const docs = await Order.find(filter)
    .populate("userId", "name email phone")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const orders = docs.map((o) => ({
    ...o,
    id: o._id.toString(),
    user: o.userId
      ? { id: o.userId._id.toString(), name: o.userId.name, email: o.userId.email, phone: o.userId.phone }
      : null,
    items: (o.items || []).map((i) => ({ ...i, id: i._id.toString() })),
  }));

  return NextResponse.json({ orders });
}

export async function PATCH(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { orderId, orderStatus, courierName, trackingId, returnStatus, paymentStatus } =
      await req.json();

    if (!orderId) {
      return NextResponse.json({ error: "orderId is required." }, { status: 400 });
    }

    const existing = await Order.findById(orderId).populate("userId", "name email");
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const prevStatus = existing.orderStatus;
    const prevReturn = existing.returnStatus;

    if (orderStatus) existing.orderStatus = orderStatus;
    if (courierName !== undefined) existing.courierName = courierName;
    if (trackingId !== undefined) existing.trackingId = trackingId;
    if (returnStatus) {
      existing.returnStatus = returnStatus;
      if (returnStatus === "REFUNDED") {
        existing.paymentStatus = "REFUNDED";
      }
    }
    if (paymentStatus) existing.paymentStatus = paymentStatus;

    await existing.save();
    const updated = existing.toJSON();

    const recipientEmail = existing.userId?.email;
    const recipientName = existing.userId?.name;

    if (recipientEmail) {
      SiteSettings.findOne({ key: "default" })
        .lean()
        .then((settings) => {
          const brand = settings?.brandName || "ATELIER NOIR";
          const emailJobs = [];

          if (orderStatus && orderStatus !== prevStatus) {
            if (orderStatus === "SHIPPED") {
              emailJobs.push(
                sendEmail({
                  to: recipientEmail,
                  subject: `${settings?.orderShippedSubject || "Your Order Has Shipped"} #${updated.orderNumber} — ${brand}`,
                  html: orderShippedTemplate({ order: updated, userName: recipientName, settings }),
                })
              );
            } else if (orderStatus === "DELIVERED") {
              emailJobs.push(
                sendEmail({
                  to: recipientEmail,
                  subject: `${settings?.orderDeliveredSubject || "Order Delivered"} #${updated.orderNumber} — ${brand}`,
                  html: orderDeliveredTemplate({ order: updated, userName: recipientName, settings }),
                })
              );
            }
          }

          if (returnStatus && returnStatus !== prevReturn && returnStatus !== "NONE") {
            emailJobs.push(
              sendEmail({
                to: recipientEmail,
                subject: `${settings?.returnStatusSubject || "Return Update"} #${updated.orderNumber} — ${brand}`,
                html: returnStatusTemplate({ order: updated, userName: recipientName, settings }),
              })
            );
          }

          return Promise.all(emailJobs);
        })
        .catch((err) => console.error("Order status email failed:", err));
    }

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("PATCH /api/orders error:", error);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
