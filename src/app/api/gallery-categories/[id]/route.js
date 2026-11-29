import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import GalleryCategory from "@/models/GalleryCategory";
import GalleryImage from "@/models/GalleryImage";
import { requireAdmin } from "@/lib/api-helpers";

export async function PATCH(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
    }

    const body = await req.json();
    const update = {};
    if (typeof body.name === "string" && body.name.trim()) update.name = body.name.trim();
    if (typeof body.description === "string") update.description = body.description.trim();
    if (body.displayOrder !== undefined) update.displayOrder = Number(body.displayOrder) || 0;
    if (typeof body.isActive === "boolean") update.isActive = body.isActive;

    const updated = await GalleryCategory.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    return NextResponse.json({
      category: { ...JSON.parse(JSON.stringify(updated)), id: updated._id.toString() },
    });
  } catch (error) {
    console.error("PATCH /api/gallery-categories/[id] error:", error);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
    }

    // Safely detach any gallery images referencing this category before deletion
    await GalleryImage.updateMany(
      { categoryId: new mongoose.Types.ObjectId(id) },
      { $set: { categoryId: null } }
    );
    await GalleryCategory.findByIdAndDelete(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/gallery-categories/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
