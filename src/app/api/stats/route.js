import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalAgg,
    monthAgg,
    todayAgg,
    last7DaysOrders,
    recentOrders,
    lowStockVariants,
    topItems,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { orderStatus: { not: "CANCELLED" } },
      _sum: { total: true },
      _count: { id: true },
    }),
    prisma.order.aggregate({
      where: { orderStatus: { not: "CANCELLED" }, createdAt: { gte: startOfMonth } },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { orderStatus: { not: "CANCELLED" }, createdAt: { gte: startOfToday } },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      where: { orderStatus: { not: "CANCELLED" }, createdAt: { gte: sevenDaysAgo } },
      select: { total: true, createdAt: true },
    }),
    prisma.order.findMany({
      where: { orderStatus: { not: "CANCELLED" } },
      select: {
        id: true,
        orderNumber: true,
        orderStatus: true,
        total: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 5 } },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { stock: "asc" },
      take: 10,
    }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      _sum: { quantity: true, price: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  const dailyTotals = new Map();
  for (const o of last7DaysOrders) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    dailyTotals.set(key, (dailyTotals.get(key) || 0) + o.total);
  }

  const salesChart = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(now);
    day.setDate(now.getDate() - i);
    const label = day.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" });
    const dayStr = day.toISOString().slice(0, 10);
    salesChart.push({ label, revenue: dailyTotals.get(dayStr) || 0 });
  }

  return NextResponse.json({
    kpis: {
      todayRevenue: todayAgg._sum.total || 0,
      monthRevenue: monthAgg._sum.total || 0,
      totalRevenue: totalAgg._sum.total || 0,
      totalOrders: totalAgg._count.id || 0,
    },
    salesChart,
    topProducts: topItems.map((t) => ({
      name: t.productName,
      unitsSold: t._sum.quantity || 0,
      revenue: (t._sum.price || 0) * (t._sum.quantity || 0),
    })),
    lowStockVariants,
    recentOrders,
  });
}
