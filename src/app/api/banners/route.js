import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const banners = await prisma.heroBanner.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ banners });
}

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { title, subtitle, ctaText, ctaLink, imageUrl, isActive, sortOrder } =
      await req.json();

    if (!title || !subtitle || !imageUrl) {
      return NextResponse.json(
        { error: "Title, subtitle, and imageUrl are required." },
        { status: 400 }
      );
    }

    const banner = await prisma.heroBanner.create({
      data: {
        title,
        subtitle,
        ctaText: ctaText || "Explore Collection",
        ctaLink: ctaLink || "/shop",
        imageUrl,
        isActive: isActive !== false,
        sortOrder: Number(sortOrder || 0),
      },
    });
    return NextResponse.json({ banner }, { status: 201 });
  } catch (error) {
    console.error("POST /api/banners error:", error);
    return NextResponse.json({ error: "Failed to create banner." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id, isActive } = await req.json();
  if (!id) return NextResponse.json({ error: "Banner ID required." }, { status: 400 });

  const banner = await prisma.heroBanner.update({
    where: { id },
    data: { isActive: Boolean(isActive) },
  });
  return NextResponse.json({ banner });
}

export async function DELETE(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Banner ID required." }, { status: 400 });

  await prisma.heroBanner.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
