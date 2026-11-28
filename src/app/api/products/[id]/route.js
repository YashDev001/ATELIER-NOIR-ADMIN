import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { requireAdmin } from "@/lib/api-helpers";

export async function PATCH(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const {
      name,
      description,
      fabric,
      careInstructions,
      category,
      price,
      compareAtPrice,
      images,
      status,
      isTrending,
      isFeatured,
      variants,
    } = body;

    const update = {};
    if (name !== undefined) update.name = name;
    if (description !== undefined) update.description = description;
    if (fabric !== undefined) update.fabric = fabric;
    if (careInstructions !== undefined) update.careInstructions = careInstructions;
    if (category !== undefined) update.category = category;
    if (price !== undefined) update.price = Number(price);
    if (compareAtPrice !== undefined)
      update.compareAtPrice = compareAtPrice ? Number(compareAtPrice) : null;
    if (images !== undefined) update.images = images;
    if (status !== undefined) update.status = status;
    if (isTrending !== undefined) update.isTrending = Boolean(isTrending);
    if (isFeatured !== undefined) update.isFeatured = Boolean(isFeatured);
    if (Array.isArray(variants)) {
      update.variants = variants.map((v, idx) => ({
        size: v.size || "M",
        colorName: v.colorName || "Black",
        colorHex: v.colorHex || "#111111",
        sku: v.sku || `SKU-${id.slice(-4)}-${idx}-${Date.now().toString().slice(-3)}`,
        stock: Number(v.stock || 0),
      }));
    }

    const product = await Product.findByIdAndUpdate(id, update, { new: true });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product: product.toJSON() });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const { id } = await params;
  await Product.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
