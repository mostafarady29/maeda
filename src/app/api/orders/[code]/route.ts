import { NextRequest, NextResponse } from "next/server";
import { getOrderByCode, updateOrderStatus } from "@/lib/data";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/format";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = getOrderByCode(decodeURIComponent(code));
  if (!order) {
    return NextResponse.json({ error: "لم نعثر على هذا الطلب" }, { status: 404, headers: NO_STORE });
  }
  return NextResponse.json({ order, serverTime: new Date().toISOString() }, { headers: NO_STORE });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }
  const status = String(body.status ?? "");
  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    return NextResponse.json({ error: "حالة الطلب غير صالحة" }, { status: 400 });
  }
  const order = updateOrderStatus(decodeURIComponent(code), status as OrderStatus);
  if (!order) {
    return NextResponse.json({ error: "لم نعثر على هذا الطلب" }, { status: 404 });
  }
  return NextResponse.json({ order }, { headers: NO_STORE });
}
