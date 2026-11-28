import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { requireAdmin } from "@/lib/api-helpers";
import { slugify } from "@/lib/utils";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  await connectDB();
  const docs = await Product.find().sort({ createdAt: -1 }).lean();
  const products = docs.map((p) => ({
    ...p,
    id: p._id.toString(),
    variants: (p.variants || []).map((v) => ({ ...v, id: v._id.toString() })),
  }));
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

    await connectDB();
    const baseSlug = slugify(name);
    const existing = await Product.findOne({ slug: baseSlug }).select("_id").lean();
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const product = await Product.create({
      name,
      slug,
      description,
      fabric: fabric || "",
      careInstructions: careInstructions || "",
      category,
      price: Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
      images: Array.isArray(images) ? images : [],
      status: status === "DRAFT" ? "DRAFT" : "ACTIVE",
      isTrending: Boolean(isTrending),
      isFeatured: Boolean(isFeatured),
      variants: (variants || []).map((v, idx) => ({
        size: v.size || "M",
        colorName: v.colorName || "Black",
        colorHex: v.colorHex || "#111111",
        sku: v.sku || `${slug.toUpperCase().slice(0, 6)}-${idx}-${Date.now().toString().slice(-3)}`,
        stock: Number(v.stock || 0),
      })),
    });

    return NextResponse.json({ product: product.toJSON() }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
