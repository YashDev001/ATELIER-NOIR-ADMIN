import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import HeroBanner from "@/models/HeroBanner";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const docs = await HeroBanner.find().sort({ sortOrder: 1 }).lean();
  const banners = docs.map((b) => ({ ...b, id: b._id.toString() }));
  return NextResponse.json({ banners });
}

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { title, subtitle, ctaText, ctaLink, imageUrl, isActive, sortOrder } =
      await req.json();

    if (!title || !subtitle || !imageUrl) {
      return NextResponse.json(
        { error: "Title, subtitle, and imageUrl are required." },
        { status: 400 }
      );
    }

    await connectDB();
    const banner = await HeroBanner.create({
      title,
      subtitle,
      ctaText: ctaText || "Explore Collection",
      ctaLink: ctaLink || "/shop",
      imageUrl,
      isActive: isActive !== false,
      sortOrder: Number(sortOrder || 0),
    });
    return NextResponse.json({ banner: banner.toJSON() }, { status: 201 });
  } catch (error) {
    console.error("POST /api/banners error:", error);
    return NextResponse.json({ error: "Failed to create banner." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id, isActive } = await req.json();
  if (!id) return NextResponse.json({ error: "Banner ID required." }, { status: 400 });

  await connectDB();
  const banner = await HeroBanner.findByIdAndUpdate(
    id,
    { isActive: Boolean(isActive) },
    { new: true }
  );
  return NextResponse.json({ banner: banner?.toJSON() });
}

export async function DELETE(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Banner ID required." }, { status: 400 });

  await connectDB();
  await HeroBanner.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
