import { NextRequest, NextResponse } from "next/server";
import { updateMenuItem } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return NextResponse.json({ error: "رقم الصنف غير صالح" }, { status: 400 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
  const patch: { available?: boolean; featured?: boolean } = {};
  if (typeof body.available === "boolean") patch.available = body.available;
  if (typeof body.featured === "boolean") patch.featured = body.featured;
  if (patch.available === undefined && patch.featured === undefined) {
    return NextResponse.json({ error: "لا يوجد تغيير مطلوب" }, { status: 400 });
  }
  const item = updateMenuItem(itemId, patch);
  if (!item) return NextResponse.json({ error: "لم نعثر على الصنف" }, { status: 404 });
  return NextResponse.json({ item });
}
