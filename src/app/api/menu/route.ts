import { NextRequest, NextResponse } from "next/server";
import { OrderError, createMenuItem, listCategories, listMenuItems } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ categories: listCategories(), items: listMenuItems({ includeUnavailable: true }) });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const name = String(body.name ?? "").trim().replace(/\s+/g, " ");
  const description = String(body.description ?? "").trim().slice(0, 240);
  const categoryId = Number(body.categoryId);
  const price = Number(body.price);
  const prepMinutes = Number(body.prepMinutes ?? 10);
  const emoji = String(body.emoji ?? "🍽️").trim().slice(0, 8) || "🍽️";
  const badgeRaw = String(body.badge ?? "").trim().slice(0, 24);
  const badge = badgeRaw ? badgeRaw : null;

  if (name.length < 2) return NextResponse.json({ error: "اكتب اسم الصنف (حرفين على الأقل)" }, { status: 400 });
  if (!Number.isInteger(categoryId)) return NextResponse.json({ error: "اختر القسم" }, { status: 400 });
  if (!Number.isFinite(price) || price < 5 || price > 5000) {
    return NextResponse.json({ error: "أدخل سعرًا صحيحًا بين ٥ و٥٠٠٠ ج.م" }, { status: 400 });
  }
  if (!Number.isFinite(prepMinutes) || prepMinutes < 1 || prepMinutes > 120) {
    return NextResponse.json({ error: "وقت التحضير يجب أن يكون بين ١ و١٢٠ دقيقة" }, { status: 400 });
  }

  try {
    const item = createMenuItem({
      name,
      categoryId,
      description,
      price: Math.round(price),
      emoji,
      badge,
      prepMinutes: Math.round(prepMinutes),
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("createMenuItem failed", err);
    return NextResponse.json({ error: "تعذر إضافة الصنف — حاول مرة أخرى" }, { status: 500 });
  }
}
