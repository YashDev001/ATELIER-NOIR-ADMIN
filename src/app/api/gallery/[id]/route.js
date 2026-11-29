import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import GalleryImage from "@/models/GalleryImage";
import { requireAdmin } from "@/lib/api-helpers";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";

export async function PATCH(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid image ID." }, { status: 400 });
    }

    const body = await req.json();
    const update = {};
    if (typeof body.title === "string") update.title = body.title.trim();
    if (typeof body.description === "string") update.description = body.description.trim();
    if (typeof body.altText === "string") update.altText = body.altText.trim();
    if (typeof body.isFeatured === "boolean") update.isFeatured = body.isFeatured;
    if (body.displayOrder !== undefined) update.displayOrder = Number(body.displayOrder) || 0;
    if (["PUBLISHED", "DRAFT"].includes(body.status)) update.status = body.status;
    if (body.categoryId !== undefined) {
      update.categoryId =
        body.categoryId && mongoose.Types.ObjectId.isValid(body.categoryId)
          ? new mongoose.Types.ObjectId(body.categoryId)
          : null;
    }

    const updated = await GalleryImage.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: "Gallery image not found." }, { status: 404 });
    }

    return NextResponse.json({
      image: { ...JSON.parse(JSON.stringify(updated)), id: updated._id.toString() },
    });
  } catch (error) {
    console.error("PATCH /api/gallery/[id] error:", error);
    return NextResponse.json({ error: "Failed to update gallery image." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid image ID." }, { status: 400 });
    }

    const deleted = await GalleryImage.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Gallery image not found." }, { status: 404 });
    }

    if (deleted.publicId) {
      await deleteImageFromCloudinary(deleted.publicId);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/gallery/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete gallery image." }, { status: 500 });
  }
}
