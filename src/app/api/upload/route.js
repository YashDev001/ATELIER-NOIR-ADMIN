import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 8 * 1024 * 1024;

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const folder = formData.get("folder") || "atelier-noir/products";
    const files = formData.getAll("files").filter(Boolean);
    const singleFile = formData.get("file");
    if (singleFile && files.length === 0) files.push(singleFile);

    if (files.length === 0) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const uploadedList = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: `Invalid file type (${file.type}). Allowed: JPG, JPEG, PNG, WebP.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_SIZE_BYTES) {
        return NextResponse.json(
          { error: "File exceeds 8MB limit." },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;
      const uploaded = await uploadImageToCloudinary(base64, String(folder));
      uploadedList.push(uploaded);
    }

    if (uploadedList.length === 1 && !formData.getAll("files").length) {
      return NextResponse.json(uploadedList[0], { status: 201 });
    }
    return NextResponse.json({ images: uploadedList }, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "Image upload failed." }, { status: 500 });
  }
}
