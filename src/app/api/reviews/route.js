import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import Product from "@/models/Product";
import User from "@/models/User";
import { requireAdmin } from "@/lib/api-helpers";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";

export async function GET(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const rating = searchParams.get("rating");
    const productId = searchParams.get("productId");
    const search = searchParams.get("search")?.trim();
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 20));

    const filter = {};
    if (status && status !== "ALL") filter.status = status;
    if (rating && rating !== "ALL") filter.rating = Number(rating);
    if (productId && productId !== "ALL" && mongoose.Types.ObjectId.isValid(productId)) {
      filter.productId = new mongoose.Types.ObjectId(productId);
    }
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      const [matchingUsers, matchingProducts] = await Promise.all([
        User.find({ name: regex }).select("_id").lean(),
        Product.find({ name: regex }).select("_id").lean(),
      ]);
      filter.$or = [
        { title: regex },
        { comment: regex },
        { userId: { $in: matchingUsers.map((u) => u._id) } },
        { productId: { $in: matchingProducts.map((p) => p._id) } },
      ];
    }

    const [
      docs,
      totalFiltered,
      totalCount,
      pendingCount,
      approvedCount,
      rejectedCount,
      withImagesCount,
      productsList,
    ] = await Promise.all([
      Review.find(filter)
        .populate("userId", "name email")
        .populate("productId", "name slug images")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Review.countDocuments(filter),
      Review.countDocuments(),
      Review.countDocuments({ status: "PENDING" }),
      Review.countDocuments({ status: "APPROVED" }),
      Review.countDocuments({ status: "REJECTED" }),
      Review.countDocuments({ "images.0": { $exists: true } }),
      Product.find({}).select("name").sort({ name: 1 }).lean(),
    ]);

    const reviews = docs.map((r) => ({
      ...JSON.parse(JSON.stringify(r)),
      id: r._id.toString(),
      customerName: r.userId?.name || "Client",
      customerEmail: r.userId?.email || "",
      productName: r.productId?.name || "Deleted Product",
      productSlug: r.productId?.slug || "",
    }));

    return NextResponse.json({
      reviews,
      total: totalFiltered,
      page,
      totalPages: Math.max(1, Math.ceil(totalFiltered / limit)),
      stats: {
        total: totalCount,
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
        withImages: withImagesCount,
      },
      products: productsList.map((p) => ({ id: p._id.toString(), name: p.name })),
    });
  } catch (error) {
    console.error("GET /api/reviews (admin) error:", error);
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { ids, action } = await req.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "No review IDs selected." }, { status: 400 });
    }

    await connectDB();
    const validIds = ids
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    if (action === "DELETE") {
      const toDelete = await Review.find({ _id: { $in: validIds } }).lean();
      for (const r of toDelete) {
        for (const img of r.images || []) {
          if (img.publicId) await deleteImageFromCloudinary(img.publicId);
        }
      }
      await Review.deleteMany({ _id: { $in: validIds } });
    } else if (["APPROVED", "REJECTED", "HIDDEN", "PENDING"].includes(action)) {
      await Review.updateMany({ _id: { $in: validIds } }, { $set: { status: action } });
    } else {
      return NextResponse.json({ error: "Invalid bulk action." }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/reviews (admin bulk) error:", error);
    return NextResponse.json({ error: "Bulk moderation failed." }, { status: 500 });
  }
}
