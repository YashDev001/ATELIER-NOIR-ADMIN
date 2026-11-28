import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-helpers";

export async function PATCH(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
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

    const data = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (fabric !== undefined) data.fabric = fabric;
    if (careInstructions !== undefined) data.careInstructions = careInstructions;
    if (category !== undefined) data.category = category;
    if (price !== undefined) data.price = Number(price);
    if (compareAtPrice !== undefined)
      data.compareAtPrice = compareAtPrice ? Number(compareAtPrice) : null;
    if (images !== undefined) data.images = images;
    if (status !== undefined) data.status = status;
    if (isTrending !== undefined) data.isTrending = Boolean(isTrending);
    if (isFeatured !== undefined) data.isFeatured = Boolean(isFeatured);

    if (Array.isArray(variants)) {
      await prisma.productVariant.deleteMany({ where: { productId: id } });
      data.variants = {
        create: variants.map((v, idx) => ({
          size: v.size || "M",
          colorName: v.colorName || "Black",
          colorHex: v.colorHex || "#111111",
          sku: v.sku || `SKU-${id.slice(-4)}-${idx}-${Date.now().toString().slice(-3)}`,
          stock: Number(v.stock || 0),
        })),
      };
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: { variants: true },
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
