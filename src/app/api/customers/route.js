import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
      orders: {
        select: { id: true, orderNumber: true, total: true, orderStatus: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const customers = users.map((u) => ({
    ...u,
    orderCount: u.orders.length,
    totalSpend: u.orders
      .filter((o) => o.orderStatus !== "CANCELLED")
      .reduce((s, o) => s + o.total, 0),
  }));

  return NextResponse.json({ customers });
}
