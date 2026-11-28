import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [kpiAgg, last7DaysOrders, recentOrdersDocs, lowStockProducts, topProductsAgg] =
    await Promise.all([
      Order.aggregate([
        { $match: { orderStatus: { $ne: "CANCELLED" } } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$total" },
            totalOrders: { $sum: 1 },
            monthRevenue: {
              $sum: { $cond: [{ $gte: ["$createdAt", startOfMonth] }, "$total", 0] },
            },
            todayRevenue: {
              $sum: { $cond: [{ $gte: ["$createdAt", startOfToday] }, "$total", 0] },
            },
          },
        },
      ]),
      Order.find({
        orderStatus: { $ne: "CANCELLED" },
        createdAt: { $gte: sevenDaysAgo },
      })
        .select("total createdAt")
        .lean(),
      Order.find({ orderStatus: { $ne: "CANCELLED" } })
        .select("orderNumber orderStatus total createdAt userId")
        .populate("userId", "name email")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Product.find({ "variants.stock": { $lte: 5 } })
        .select("name slug variants")
        .limit(10)
        .lean(),
      Order.aggregate([
        { $match: { orderStatus: { $ne: "CANCELLED" } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productName",
            unitsSold: { $sum: "$items.quantity" },
            revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          },
        },
        { $sort: { unitsSold: -1 } },
        { $limit: 5 },
      ]),
    ]);

  const kpis = kpiAgg[0] || {
    todayRevenue: 0,
    monthRevenue: 0,
    totalRevenue: 0,
    totalOrders: 0,
  };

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

  const lowStockVariants = [];
  for (const p of lowStockProducts) {
    for (const v of p.variants || []) {
      if (v.stock <= 5) {
        lowStockVariants.push({
          id: v._id.toString(),
          size: v.size,
          colorName: v.colorName,
          sku: v.sku,
          stock: v.stock,
          product: { name: p.name, slug: p.slug },
        });
      }
    }
  }
  lowStockVariants.sort((a, b) => a.stock - b.stock);

  return NextResponse.json({
    kpis: {
      todayRevenue: kpis.todayRevenue || 0,
      monthRevenue: kpis.monthRevenue || 0,
      totalRevenue: kpis.totalRevenue || 0,
      totalOrders: kpis.totalOrders || 0,
    },
    salesChart,
    topProducts: topProductsAgg.map((t) => ({
      name: t._id,
      unitsSold: t.unitsSold,
      revenue: t.revenue,
    })),
    lowStockVariants: lowStockVariants.slice(0, 10),
    recentOrders: recentOrdersDocs.map((o) => ({
      id: o._id.toString(),
      orderNumber: o.orderNumber,
      orderStatus: o.orderStatus,
      total: o.total,
      createdAt: o.createdAt,
      user: o.userId ? { name: o.userId.name, email: o.userId.email } : null,
    })),
  });
}
