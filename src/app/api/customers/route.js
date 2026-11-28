import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import Order from "@/models/Order";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const [users, orderStats] = await Promise.all([
    User.find().select("name email phone role createdAt").sort({ createdAt: -1 }).lean(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: "CANCELLED" } } },
      {
        $group: {
          _id: "$userId",
          orderCount: { $sum: 1 },
          totalSpend: { $sum: "$total" },
        },
      },
    ]),
  ]);

  const statsMap = new Map(orderStats.map((s) => [s._id.toString(), s]));
  const customers = users.map((u) => {
    const stat = statsMap.get(u._id.toString()) || { orderCount: 0, totalSpend: 0 };
    return {
      ...u,
      id: u._id.toString(),
      orderCount: stat.orderCount,
      totalSpend: stat.totalSpend,
    };
  });

  return NextResponse.json({ customers });
}
