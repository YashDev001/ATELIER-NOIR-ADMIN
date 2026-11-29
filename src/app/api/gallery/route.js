import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import GalleryImage from "@/models/GalleryImage";
import GalleryCategory from "@/models/GalleryCategory";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const categoryId = searchParams.get("categoryId");
    const featured = searchParams.get("featured");
    const search = searchParams.get("search")?.trim();
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(60, Math.max(1, Number(searchParams.get("limit")) || 24));

    const filter = {};
    if (status && status !== "ALL") filter.status = status;
    if (categoryId && categoryId !== "ALL" && mongoose.Types.ObjectId.isValid(categoryId)) {
      filter.categoryId = new mongoose.Types.ObjectId(categoryId);
    }
    if (featured === "true") filter.isFeatured = true;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: regex }, { description: regex }, { altText: regex }];
    }

    const [
      imageDocs,
      totalFiltered,
      totalCount,
      publishedCount,
      draftCount,
      featuredCount,
      categoriesDocs,
    ] = await Promise.all([
      GalleryImage.find(filter)
        .populate("categoryId", "name slug")
        .sort({ displayOrder: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      GalleryImage.countDocuments(filter),
      GalleryImage.countDocuments(),
      GalleryImage.countDocuments({ status: "PUBLISHED" }),
      GalleryImage.countDocuments({ status: "DRAFT" }),
      GalleryImage.countDocuments({ isFeatured: true }),
      GalleryCategory.find({}).sort({ displayOrder: 1, name: 1 }).lean(),
    ]);

    return NextResponse.json({
      images: imageDocs.map((img) => ({
        ...JSON.parse(JSON.stringify(img)),
        id: img._id.toString(),
        categoryName: img.categoryId?.name || "Uncategorized",
      })),
      categories: categoriesDocs.map((c) => ({
        ...JSON.parse(JSON.stringify(c)),
        id: c._id.toString(),
      })),
      total: totalFiltered,
      page,
      totalPages: Math.max(1, Math.ceil(totalFiltered / limit)),
      stats: {
        total: totalCount,
        published: publishedCount,
        draft: draftCount,
        featured: featuredCount,
        totalCategories: categoriesDocs.length,
      },
    });
  } catch (error) {
    console.error("GET /api/gallery (admin) error:", error);
    return NextResponse.json({ error: "Failed to load gallery." }, { status: 500 });
  }
}

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [body];

    const docsToInsert = items
      .filter((item) => item && typeof item.imageUrl === "string" && item.imageUrl.trim())
      .map((item) => ({
        title: (item.title || "").trim(),
        description: (item.description || "").trim(),
        imageUrl: item.imageUrl.trim(),
        publicId: item.publicId || "",
        altText: (item.altText || item.title || "ATELIER NOIR Lookbook").trim(),
        categoryId:
          item.categoryId && mongoose.Types.ObjectId.isValid(item.categoryId)
            ? new mongoose.Types.ObjectId(item.categoryId)
            : null,
        isFeatured: Boolean(item.isFeatured),
        displayOrder: Number(item.displayOrder) || 0,
        status: item.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
        sourceType: "ADMIN",
      }));

    if (docsToInsert.length === 0) {
      return NextResponse.json({ error: "At least one valid image URL is required." }, { status: 400 });
    }

    const inserted = await GalleryImage.insertMany(docsToInsert);
    return NextResponse.json(
      {
        images: inserted.map((d) => ({ ...JSON.parse(JSON.stringify(d)), id: d._id.toString() })),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/gallery (admin) error:", error);
    return NextResponse.json({ error: "Failed to create gallery image(s)." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { orders } = await req.json();
    if (!Array.isArray(orders)) {
      return NextResponse.json({ error: "orders array is required." }, { status: 400 });
    }

    await Promise.all(
      orders
        .filter((o) => o?.id && mongoose.Types.ObjectId.isValid(o.id))
        .map((o) =>
          GalleryImage.findByIdAndUpdate(o.id, {
            $set: { displayOrder: Number(o.displayOrder) || 0 },
          })
        )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/gallery (reorder) error:", error);
    return NextResponse.json({ error: "Failed to reorder images." }, { status: 500 });
  }
}
