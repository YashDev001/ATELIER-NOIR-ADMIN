import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-helpers";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

export async function POST(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file) return NextResponse.json({ error: "No file provided." }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = `data:${file.type};base64,${buffer.toString("base64")}`;

    const uploaded = await uploadImageToCloudinary(base64);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "Image upload failed." }, { status: 500 });
  }
}
