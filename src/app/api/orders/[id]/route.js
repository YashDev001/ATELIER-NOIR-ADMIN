import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const { id } = await params;
  const orderDoc = await Order.findById(id).populate("userId", "name email phone").lean();
  if (!orderDoc) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    order: {
      ...orderDoc,
      id: orderDoc._id.toString(),
      user: orderDoc.userId
        ? { name: orderDoc.userId.name, email: orderDoc.userId.email, phone: orderDoc.userId.phone }
        : null,
      items: (orderDoc.items || []).map((i) => ({ ...i, id: i._id.toString() })),
    },
  });
}
