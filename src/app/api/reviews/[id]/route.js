import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import GalleryImage from "@/models/GalleryImage";
import SiteSettings from "@/models/SiteSettings";
import { requireAdmin } from "@/lib/api-helpers";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";

export async function GET(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
    }

    const review = await Review.findById(id)
      .populate("userId", "name email")
      .populate("productId", "name slug images")
      .lean();

    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    return NextResponse.json({
      review: { ...JSON.parse(JSON.stringify(review)), id: review._id.toString() },
    });
  } catch (error) {
    console.error("GET /api/reviews/[id] error:", error);
    return NextResponse.json({ error: "Failed to load review." }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
    }

    const body = await req.json();
    const review = await Review.findById(id).populate("productId", "name").lean();
    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    const update = {};
    if (["PENDING", "APPROVED", "REJECTED", "HIDDEN"].includes(body.status)) {
      update.status = body.status;
    }
    if (typeof body.moderationNote === "string") {
      update.moderationNote = body.moderationNote;
    }
    if (typeof body.title === "string") update.title = body.title;
    if (typeof body.comment === "string") update.comment = body.comment;

    if (body.promoteToGallery) {
      const settings = await SiteSettings.findOne({ key: "default" }).lean();
      if (!settings?.allowReviewImagesInGallery) {
        return NextResponse.json(
          { error: "Review-to-gallery inclusion is disabled in Gallery Display Controls." },
          { status: 400 }
        );
      }
      if (!review.galleryConsent) {
        return NextResponse.json(
          { error: "Customer did not consent to sharing these images in the public gallery." },
          { status: 400 }
        );
      }
      if (!review.images?.length) {
        return NextResponse.json(
          { error: "This review has no images to add to the gallery." },
          { status: 400 }
        );
      }

      const categoryId =
        body.galleryCategoryId && mongoose.Types.ObjectId.isValid(body.galleryCategoryId)
          ? new mongoose.Types.ObjectId(body.galleryCategoryId)
          : null;

      await GalleryImage.insertMany(
        review.images.map((img, idx) => ({
          title: review.title || review.productId?.name || "Client Look",
          description: review.comment?.slice(0, 200) || "",
          imageUrl: img.url,
          publicId: img.publicId || "",
          altText: img.altText || review.productId?.name || "Customer styling look",
          categoryId,
          isFeatured: false,
          displayOrder: idx,
          status: "PUBLISHED",
          sourceType: "CUSTOMER_REVIEW",
          sourceReviewId: review._id,
        }))
      );
      update.addedToGallery = true;
    }

    const updated = await Review.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    return NextResponse.json({
      review: { ...JSON.parse(JSON.stringify(updated)), id: updated._id.toString() },
    });
  } catch (error) {
    console.error("PATCH /api/reviews/[id] error:", error);
    return NextResponse.json({ error: "Failed to update review." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid review ID." }, { status: 400 });
    }

    const review = await Review.findByIdAndDelete(id).lean();
    if (!review) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    for (const img of review.images || []) {
      if (img.publicId) await deleteImageFromCloudinary(img.publicId);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/reviews/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete review." }, { status: 500 });
  }
}
