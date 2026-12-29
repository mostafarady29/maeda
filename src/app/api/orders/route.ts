import { NextRequest, NextResponse } from "next/server";
import { OrderError, createOrder, getActiveOrders, listOrders } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const status = req.nextUrl.searchParams.get("status");
  if (status === "active") {
    return NextResponse.json(
      { orders: getActiveOrders(), serverTime: new Date().toISOString() },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json({ orders: listOrders({ limit: 50 }) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? (body.items as Record<string, unknown>[]) : [];
  const items = rawItems
    .map((i) => ({ id: Number(i?.id), qty: Number(i?.qty) }))
    .filter((i) => Number.isInteger(i.id) && Number.isInteger(i.qty) && i.qty > 0);

  if (items.length === 0) {
    return NextResponse.json({ error: "أضف صنفًا واحدًا على الأقل قبل إرسال الطلب." }, { status: 400 });
  }

  try {
    const order = createOrder({
      table: Number(body.table),
      items,
      name: typeof body.name === "string" ? body.name : "",
      notes: typeof body.notes === "string" ? body.notes : "",
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("createOrder failed", err);
    return NextResponse.json({ error: "تعذر إرسال الطلب — حاول مرة أخرى." }, { status: 500 });
  }
}
