import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Category from "@/models/Category";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const docs = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
  const categories = docs.map((c) => ({ ...c, id: c._id.toString() }));
  return NextResponse.json({ categories });
}

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { name, slug, image, sortOrder, isActive } = await req.json();
    if (!name?.trim()) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const finalSlug = (slug || name)
      .toUpperCase()
      .trim()
      .replace(/[^A-Z0-9]+/g, "_")
      .replace(/^_|_$/g, "");

    await connectDB();
    const existing = await Category.findOne({ slug: finalSlug }).lean();
    if (existing) {
      return NextResponse.json(
        { error: `Category "${finalSlug}" already exists.` },
        { status: 409 }
      );
    }

    const category = await Category.create({
      name: name.trim(),
      slug: finalSlug,
      image: image?.trim() || "",
      sortOrder: Number(sortOrder || 0),
      isActive: isActive !== false,
    });

    return NextResponse.json({ category: category.toJSON() }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id, name, image, isActive, sortOrder } = await req.json();
  if (!id) return NextResponse.json({ error: "Category ID is required." }, { status: 400 });

  await connectDB();
  const update = {};
  if (name !== undefined) update.name = name.trim();
  if (image !== undefined) update.image = image.trim();
  if (isActive !== undefined) update.isActive = Boolean(isActive);
  if (sortOrder !== undefined) update.sortOrder = Number(sortOrder);

  const category = await Category.findByIdAndUpdate(id, update, { new: true });
  return NextResponse.json({ category: category?.toJSON() });
}

export async function DELETE(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Category ID is required." }, { status: 400 });

  await connectDB();
  await Category.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
