import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import SiteSettings from "@/models/SiteSettings";
import { requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    let settings = await SiteSettings.findOne({ key: "default" }).lean();
    if (!settings) {
      const created = await SiteSettings.create({ key: "default" });
      settings = created.toJSON();
    } else {
      settings.id = settings._id.toString();
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json(
      { error: "Database unavailable. Check MONGODB_URI in admin/.env." },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    delete body._id;
    delete body.id;
    delete body.key;

    await connectDB();
    const updated = await SiteSettings.findOneAndUpdate(
      { key: "default" },
      { $set: body },
      { upsert: true, new: true }
    );

    return NextResponse.json({ settings: updated.toJSON() });
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
