import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Coupon from "@/models/Coupon";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const docs = await Coupon.find().sort({ createdAt: -1 }).lean();
  const coupons = docs.map((c) => ({ ...c, id: c._id.toString() }));
  return NextResponse.json({ coupons });
}

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { code, discountType, discountValue, minCartValue, maxUsage, expiresAt } =
      await req.json();

    if (!code || !discountValue) {
      return NextResponse.json({ error: "Code and discount value are required." }, { status: 400 });
    }

    await connectDB();
    const coupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      discountType: discountType === "FLAT" ? "FLAT" : "PERCENTAGE",
      discountValue: Number(discountValue),
      minCartValue: Number(minCartValue || 0),
      maxUsage: maxUsage ? Number(maxUsage) : null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      isActive: true,
    });
    return NextResponse.json({ coupon: coupon.toJSON() }, { status: 201 });
  } catch (error) {
    console.error("POST /api/coupons error:", error);
    return NextResponse.json({ error: "Failed to create coupon." }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Coupon ID required." }, { status: 400 });

  await connectDB();
  await Coupon.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
