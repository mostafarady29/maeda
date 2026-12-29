"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { OrderWithItems } from "@/lib/data";
import { ORDER_STATUSES, STATUS_META, ar, elapsedLabel, formatEGP, formatTime, type OrderStatus } from "@/lib/format";
import { ZaytoonLogo } from "@/components/Logo";
import { Icon } from "@/components/icons";
import { DishVisual } from "@/components/DishVisual";

const STEPS: { key: Exclude<OrderStatus, "cancelled">; label: string; desc: string; icon: string }[] = [
  { key: "new", label: "تم استلام الطلب", desc: "الطلب وصل للمطبخ", icon: "receipt" },
  { key: "preparing", label: "قيد التحضير", desc: "الشيف بيجهّز أطباقك", icon: "flame" },
  { key: "ready", label: "جاهز للتقديم", desc: "في الطريق لطاولتك", icon: "bell" },
  { key: "served", label: "تم التقديم", desc: "بالهنا والشفا!", icon: "checkCircle" },
];

const ACTIVE: OrderStatus[] = ["new", "preparing", "ready"];

function stepIndex(status: OrderStatus) {
  if (status === "cancelled") return -1;
  return STEPS.findIndex((s) => s.key === status);
}

const HERO_COPY: Record<OrderStatus, { title: (name: string) => string; sub: string }> = {
  new: {
    title: (name) => `تم استلام طلبك${name ? ` يا ${name}` : ""}!`,
    sub: "المطبخ استلم طلبك دلوقتي وهنبدأ تحضيره في أسرع وقت. تقدر تتابع كل خطوة من هنا.",
  },
  preparing: {
    title: () => "الشيف بدأ يحضّر طلبك 👨‍🍳",
    sub: "أطباقك بتتحضّر على الفحم وبتتجمّع دلوقتي. خليك متابع، هنبلغك أول ما يبقى جاهز.",
  },
  ready: {
    title: () => "طلبك جاهز وفي الطريق لطاولتك 🔔",
    sub: "الجرسون أخد طلبك وهيوصل لطاولتك خلال لحظات. جهّز نفسك للأكل!",
  },
  served: {
    title: (name) => `بالهنا والشفا${name ? ` يا ${name}` : ""}! 🎉`,
    sub: "تم تقديم طلبك على طاولتك. لو حابب تضيف حاجة، تقدر تطلب أصنافًا أخرى من نفس المنيو.",
  },
  cancelled: {
    title: () => "تم إلغاء هذا الطلب",
    sub: "لو ده حصل بالخطأ أو محتاج مساعدة، كلّم الجرسون وهو هيساعدك فورًا.",
  },
};

export function OrderTracker({ initialOrder }: { initialOrder: OrderWithItems }) {
  const [order, setOrder] = useState(initialOrder);
  const [syncing, setSyncing] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const busyRef = useRef(false);

  const isActive = ACTIVE.includes(order.status);

  const refresh = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setSyncing(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.code)}`, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { order?: OrderWithItems };
        if (data.order) {
          setOrder(data.order);
          setUpdatedAt(Date.now());
        }
      }
    } catch {
      /* keep last known state */
    } finally {
      busyRef.current = false;
      setSyncing(false);
    }
  }, [order.code]);

  useEffect(() => {
    setNow(Date.now());
    const clock = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(clock);
  }, []);

  useEffect(() => {
    if (!isActive) return;
    const id = window.setInterval(() => {
      void refresh();
    }, 3500);
    return () => window.clearInterval(id);
  }, [isActive, refresh]);

  // When the kitchen marks the order served/ready, refresh once immediately on visibility change.
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible" && ACTIVE.includes(order.status)) void refresh();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [order.status, refresh]);

  const meta = STATUS_META[order.status];
  const idx = stepIndex(order.status);
  const copy = HERO_COPY[order.status];
  const progress = order.status === "cancelled" ? 0 : idx <= 0 ? 0 : idx / (STEPS.length - 1);
  const totalQty = order.items.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-surface pb-16">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-surface/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[64px] w-full max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <ZaytoonLogo href="/menu?table=5" compact />
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-olive-100 px-3 py-1.5 text-[11px] font-extrabold text-olive-800">
              <Icon name="table" className="h-3.5 w-3.5" />
              طاولة {ar(order.table_number)}
            </span>
            <Link href={`/menu?table=${order.table_number}`} className="rounded-xl bg-white px-3.5 py-2 text-[11.5px] font-extrabold text-brand-700 ring-1 ring-line transition hover:bg-brand-50">
              المنيو
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 pt-6 sm:px-6">
        {/* ============================== HERO ============================== */}
        <section className="ember-gradient relative overflow-hidden rounded-[2rem] p-6 text-white shadow-2xl shadow-brand-950/30 sm:p-8">
          <div className="dots-warm-light pointer-events-none absolute inset-0 opacity-60" />
          <div className="pointer-events-none absolute -left-10 -top-10 h-44 w-44 rounded-full bg-sand-400/25 blur-2xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-lg">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-extrabold text-white ring-1 ring-white/20">
                  <span className={`h-1.5 w-1.5 rounded-full ${order.status === "cancelled" ? "bg-rose-300" : isActive ? "animate-soft-pulse bg-emerald-300" : "bg-olive-100"}`} />
                  {isActive ? "تتبع لحظي" : "آخر تحديث"}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white/80">
                  {formatTime(order.created_at)}
                </span>
              </div>
              <h1 className="mt-4 font-display text-[1.7rem] font-black leading-snug sm:text-[2.05rem]">
                {copy.title(order.customer_name)}
              </h1>
              <p className="mt-2.5 text-[13.5px] leading-7 text-white/80">{copy.sub}</p>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-2 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur sm:min-w-[180px]">
              <span className="text-[10.5px] font-semibold text-white/60">رقم الطلب</span>
              <span className="font-display text-2xl font-black tracking-wider text-sand-200">{order.code}</span>
              <div className="mt-1 h-px bg-white/15" />
              <span className="inline-flex items-center justify-between gap-3 text-[11px] font-bold text-white/80">
                <span>{ar(totalQty)} أصناف</span>
                <span className="text-white">{formatEGP(order.total)}</span>
              </span>
            </div>
          </div>

          {/* compact status row */}
          <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-black/15 px-4 py-3 ring-1 ring-white/10">
            <div className="flex items-center gap-2.5">
              <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-white/10">
                <Icon name={order.status === "cancelled" ? "x" : order.status === "served" ? "checkCircle" : order.status === "ready" ? "bell" : order.status === "preparing" ? "flame" : "receipt"} className="h-4.5 w-4.5 text-sand-200" />
              </span>
              <div>
                <p className="text-[10.5px] font-semibold text-white/60">حالة الطلب الآن</p>
                <p className="text-[13px] font-extrabold">{meta.customerLabel}</p>
              </div>
            </div>
            <span className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold ring-1 ${meta.className}`}>{meta.label}</span>
          </div>
        </section>

        {/* ============================== STEPPER ============================== */}
        {order.status !== "cancelled" && (
          <section className="mt-5 rounded-[1.8rem] border border-line/80 bg-white p-5 shadow-[0_18px_50px_-38px_rgba(36,22,17,0.55)] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold text-ink">رحلة طلبك</h2>
              <button
                type="button"
                onClick={() => void refresh()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-surface px-3 py-2 text-[11px] font-bold text-muted ring-1 ring-line transition hover:text-ink"
              >
                <Icon name="refresh" className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
                {isActive ? "تحديث تلقائي كل ثوانٍ" : "تحديث"}
              </button>
            </div>

            <div className="relative mt-7">
              {/* track */}
              <div className="absolute right-[12.5%] left-[12.5%] top-6 h-1 rounded-full bg-line" />
              <div
                className="absolute left-auto right-[12.5%] top-6 h-1 rounded-full bg-gradient-to-l from-brand-600 to-olive-500 transition-all duration-700"
                style={{ width: `calc((100% - 25%) * ${progress})` }}
              />
              <ol className="relative grid grid-cols-4 gap-2">
                {STEPS.map((step, i) => {
                  const done = i < idx;
                  const current = i === idx;
                  return (
                    <li key={step.key} className="flex flex-col items-center text-center">
                      <span
                        className={`relative z-10 grid h-12 w-12 place-items-center rounded-2xl transition-all duration-500 ${
                          done
                            ? "bg-olive-600 text-white shadow-lg shadow-olive-900/20"
                            : current
                              ? "bg-brand-700 text-white shadow-xl shadow-brand-900/30 ring-4 ring-brand-100"
                              : "bg-surface text-muted ring-1 ring-line"
                        }`}
                      >
                        {done ? <Icon name="check" className="h-5 w-5" strokeWidth={2.4} /> : <Icon name={step.icon} className={`h-5 w-5 ${current ? "animate-soft-pulse" : ""}`} />}
                        {current && isActive && (
                          <span className="absolute -inset-1 -z-10 rounded-[1.2rem] bg-brand-300/40 blur-sm" />
                        )}
                      </span>
                      <span className={`mt-3 text-[12px] font-extrabold sm:text-[13px] ${current ? "text-brand-700" : done ? "text-olive-700" : "text-muted"}`}>
                        {step.label}
                      </span>
                      <span className="mt-1 hidden text-[10.5px] font-semibold leading-4 text-muted sm:block">{step.desc}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface px-4 py-3 text-[11.5px] font-semibold text-muted">
              <span className="inline-flex items-center gap-2">
                <Icon name="clock" className="h-4 w-4 text-brand-600" />
                وقت الطلب: {formatTime(order.created_at)}
                {now !== null && <> • {elapsedLabel(order.created_at, now)}</>}
              </span>
              {order.status === "ready" ? (
                <span className="font-extrabold text-brand-700">الجرسون في الطريق لطاولة {ar(order.table_number)}</span>
              ) : order.status === "served" ? (
                <span className="font-extrabold text-olive-700">تم التقديم — بالهنا والشفا</span>
              ) : (
                <span>آخر مزامنة: {updatedAt && now !== null ? elapsedLabel(new Date(updatedAt).toISOString(), now) : "الآن"}</span>
              )}
            </div>
          </section>
        )}

        {order.status === "cancelled" && (
          <section className="mt-5 flex items-start gap-3 rounded-[1.8rem] border border-rose-200 bg-rose-50 p-5 text-rose-800">
            <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-display text-base font-extrabold">تم إلغاء الطلب</p>
              <p className="mt-1 text-[13px] leading-7">
                لو محتاج تعيد الطلب، تقدر ترجع للمنيو وترسل طلبًا جديدًا — أو تسأل الجرسون عن السبب.
              </p>
            </div>
          </section>
        )}

        {/* ============================== RECEIPT ============================== */}
        <section className="mt-5 overflow-hidden rounded-[1.8rem] border border-line/80 bg-white shadow-[0_18px_50px_-38px_rgba(36,22,17,0.55)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-line px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon name="receipt" className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-extrabold text-ink">إيصال الطلب</h2>
                <p className="text-[11.5px] font-semibold text-muted">
                  {order.code} • طاولة {ar(order.table_number)}
                  {order.customer_name ? ` • ${order.customer_name}` : ""}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-surface px-3 py-1.5 text-[11px] font-extrabold text-muted ring-1 ring-line">
              {formatTime(order.created_at)}
            </span>
          </div>

          <div className="divide-y divide-line/70 px-5 sm:px-7">
            {order.items.map((it) => (
              <div key={it.id} className="flex items-center gap-4 py-3.5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                  <DishVisual name={it.name} emoji={it.emoji} imageUrl={it.image_url} slug="" emojiClassName="text-xl" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-extrabold text-ink">{it.name}</p>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-muted">
                    {ar(it.qty)} × {formatEGP(it.price)}
                  </p>
                </div>
                <span className="font-display text-sm font-extrabold text-ink">{formatEGP(it.price * it.qty)}</span>
              </div>
            ))}
          </div>

          {order.notes && (
            <div className="mx-5 mb-1 flex items-start gap-2 rounded-2xl bg-sand-50 px-4 py-3 text-[12px] font-semibold leading-6 text-brand-900 ring-1 ring-sand-200 sm:mx-7">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-sand-600" />
              <span>
                <strong className="font-extrabold">ملاحظاتك للمطبخ:</strong> {order.notes}
              </span>
            </div>
          )}

          <div className="mt-2 space-y-2.5 border-t border-dashed border-line px-5 py-5 sm:px-7">
            <div className="flex items-center justify-between text-[12.5px] font-bold text-muted">
              <span>المجموع الفرعي ({ar(totalQty)} أصناف)</span>
              <span className="text-ink">{formatEGP(order.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-[12.5px] font-bold text-muted">
              <span>الضريبة والخدمة</span>
              <span className="text-olive-700">مشمولة</span>
            </div>
            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="font-display text-base font-extrabold text-ink">الإجمالي المستحق</span>
              <span className="font-display text-2xl font-black text-brand-700">{formatEGP(order.total)}</span>
            </div>
            <p className="pt-1 text-[11px] font-semibold text-muted">الدفع نقدًا أو بالفيزا مع الجرسون عند تقديم الطلب.</p>
          </div>
        </section>

        {/* ============================== ACTIONS ============================== */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-[1.8rem] border border-line/80 bg-gradient-to-l from-olive-50 to-brand-50 p-5 sm:flex-row sm:px-7">
          <div>
            <p className="font-display text-[15px] font-extrabold text-ink">حابب تضيف حاجة تانية؟</p>
            <p className="mt-0.5 text-xs font-semibold text-muted">ارجع للمنيو واطلب أصنافًا إضافية — هتوصلك بنفس رقم الطاولة.</p>
          </div>
          <div className="flex w-full shrink-0 gap-2.5 sm:w-auto">
            <Link
              href={`/menu?table=${order.table_number}`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-700 px-5 py-3 text-[13px] font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800 sm:flex-none"
            >
              <Icon name="utensils" className="h-4 w-4" />
              أضف أصنافًا أخرى
            </Link>
          </div>
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] font-semibold text-muted">
          <Icon name="sparkles" className="h-3.5 w-3.5 text-brand-500" />
          الصفحة دي بتتحدّث لوحدها — سيبها مفتوحة وهتشوف حالة طلبك لحظة بلحظة.
        </p>
      </main>
    </div>
  );
}

// Re-export so the constant stays referenced for validation in other modules if needed.
export const ORDER_STATUS_LIST = ORDER_STATUSES;
