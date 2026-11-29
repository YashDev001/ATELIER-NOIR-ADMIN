import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import GalleryCategory from "@/models/GalleryCategory";
import { requireAdmin } from "@/lib/api-helpers";

function toSlug(name) {
  return String(name || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const docs = await GalleryCategory.find({}).sort({ displayOrder: 1, name: 1 }).lean();
    return NextResponse.json({
      categories: docs.map((c) => ({ ...JSON.parse(JSON.stringify(c)), id: c._id.toString() })),
    });
  } catch (error) {
    console.error("GET /api/gallery-categories error:", error);
    return NextResponse.json({ error: "Failed to load gallery categories." }, { status: 500 });
  }
}

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { name, description, displayOrder, isActive } = await req.json();
    if (!name?.trim()) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const slug = toSlug(name);
    const existing = await GalleryCategory.findOne({ slug }).lean();
    if (existing) {
      return NextResponse.json({ error: "A category with this name already exists." }, { status: 409 });
    }

    const created = await GalleryCategory.create({
      name: name.trim(),
      slug,
      description: (description || "").trim(),
      displayOrder: Number(displayOrder) || 0,
      isActive: isActive !== false,
    });

    return NextResponse.json(
      { category: { ...JSON.parse(JSON.stringify(created)), id: created._id.toString() } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/gallery-categories error:", error);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
