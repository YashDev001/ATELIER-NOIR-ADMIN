import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-helpers";
import { slugify } from "@/lib/utils";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const products = await prisma.product.findMany({
    include: { variants: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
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

    if (!name || !description || !category || !price) {
      return NextResponse.json(
        { error: "Name, description, category, and price are required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(name);
    const existing = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        fabric: fabric || null,
        careInstructions: careInstructions || null,
        category,
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        images: Array.isArray(images) ? images : [],
        status: status === "DRAFT" ? "DRAFT" : "ACTIVE",
        isTrending: Boolean(isTrending),
        isFeatured: Boolean(isFeatured),
        variants: {
          create: (variants || []).map((v, idx) => ({
            size: v.size || "M",
            colorName: v.colorName || "Black",
            colorHex: v.colorHex || "#111111",
            sku: v.sku || `${slug.toUpperCase().slice(0, 6)}-${idx}-${Date.now().toString().slice(-3)}`,
            stock: Number(v.stock || 0),
          })),
        },
      },
      include: { variants: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
