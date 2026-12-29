"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { OrderWithItems } from "@/lib/data";
import { APP_TIME_ZONE, ar, formatTime, ticketUrgency, elapsedMinutes, type OrderStatus } from "@/lib/format";
import { Icon } from "@/components/icons";
import { ZaytoonLogo } from "@/components/Logo";

type ColumnKey = "new" | "preparing" | "ready";

const COLUMNS: {
  key: ColumnKey;
  label: string;
  hint: string;
  dot: string;
  ring: string;
  headerText: string;
  next: { status: OrderStatus; label: string; className: string };
  cardAccent: string;
}[] = [
  {
    key: "new",
    label: "طلبات جديدة",
    hint: "لسه واردة من الطاولات",
    dot: "bg-amber-400",
    ring: "ring-amber-400/25",
    headerText: "text-amber-300",
    next: { status: "preparing", label: "ابدأ التحضير", className: "bg-amber-400 text-amber-950 hover:bg-amber-300" },
    cardAccent: "from-amber-400/15",
  },
  {
    key: "preparing",
    label: "قيد التحضير",
    hint: "على الفحم والنار",
    dot: "bg-sky-400",
    ring: "ring-sky-400/25",
    headerText: "text-sky-300",
    next: { status: "ready", label: "جاهز للتقديم", className: "bg-emerald-500 text-white hover:bg-emerald-400" },
    cardAccent: "from-sky-400/15",
  },
  {
    key: "ready",
    label: "جاهز للتقديم",
    hint: "بانتظار الجرسون",
    dot: "bg-emerald-400",
    ring: "ring-emerald-400/25",
    headerText: "text-emerald-300",
    next: { status: "served", label: "تم التقديم ✓", className: "bg-brand-500 text-white hover:bg-brand-400" },
    cardAccent: "from-emerald-400/15",
  },
];

const URGENCY_STYLES: Record<"fresh" | "warn" | "late", string> = {
  fresh: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25",
  warn: "bg-amber-400/15 text-amber-200 ring-amber-400/30",
  late: "bg-rose-500/15 text-rose-300 ring-rose-400/30",
};

export function KitchenBoard({ initialOrders, initialNow }: { initialOrders: OrderWithItems[]; initialNow: string }) {
  const [orders, setOrders] = useState<OrderWithItems[]>(initialOrders);
  const [now, setNow] = useState<number>(() => new Date(initialNow).getTime());
  const [clockText, setClockText] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const knownIds = useRef<Set<number>>(new Set(initialOrders.map((o) => o.id)));
  const busyRef = useRef(false);

  const load = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setSyncing(true);
    try {
      const res = await fetch("/api/orders?status=active", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { orders: OrderWithItems[]; serverTime: string };
        const fresh = data.orders ?? [];
        const newOnes = fresh.filter((o) => !knownIds.current.has(o.id));
        if (newOnes.length > 0) {
          setFlash(newOnes[0].code);
          window.setTimeout(() => setFlash(null), 3500);
        }
        for (const o of fresh) knownIds.current.add(o.id);
        setOrders(fresh);
        if (data.serverTime) setNow(new Date(data.serverTime).getTime());
        setError(null);
      }
    } catch {
      /* keep last snapshot */
    } finally {
      busyRef.current = false;
      setSyncing(false);
    }
  }, []);

  // Live clock + elapsed refresher
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow(d.getTime());
      setClockText(
        new Intl.DateTimeFormat("ar-EG", {
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit",
          timeZone: APP_TIME_ZONE,
        }).format(d)
      );
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Poll active tickets
  useEffect(() => {
    const id = window.setInterval(() => {
      void load();
    }, 4000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  async function move(order: OrderWithItems, next: OrderStatus) {
    setBusy((b) => ({ ...b, [order.code]: true }));
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(order.code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error ?? "تعذّر تحديث الطلب — حاول مرة أخرى.");
        setBusy((b) => ({ ...b, [order.code]: false }));
        return;
      }
      if (next === "served" || next === "cancelled") {
        setOrders((prev) => prev.filter((o) => o.code !== order.code));
      } else {
        setOrders((prev) => prev.map((o) => (o.code === order.code ? { ...o, status: next } : o)));
      }
      // Re-sync quietly so ordering stays authoritative.
      window.setTimeout(() => void load(), 600);
    } catch {
      setError("تعذّر الاتصال بالخادم — تحقق من الشبكة.");
    } finally {
      setBusy((b) => ({ ...b, [order.code]: false }));
    }
  }

  const grouped = useMemo(() => {
    const map: Record<ColumnKey, OrderWithItems[]> = { new: [], preparing: [], ready: [] };
    for (const o of orders) {
      if (o.status === "new" || o.status === "preparing" || o.status === "ready") map[o.status].push(o);
    }
    (Object.keys(map) as ColumnKey[]).forEach((k) => map[k].sort((a, b) => a.created_at.localeCompare(b.created_at)));
    return map;
  }, [orders]);

  const totalActive = orders.length;

  return (
    <div className="min-h-screen bg-[#150d0a] text-white">
      {/* KDS top bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#150d0a]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] w-full max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <ZaytoonLogo href="/menu?table=5" light compact />
            <span className="hidden h-8 w-px bg-white/10 sm:block" />
            <div className="hidden sm:block">
              <p className="font-display text-[15px] font-extrabold leading-tight">شاشة المطبخ</p>
              <p className="text-[10.5px] font-semibold text-white/45">Kitchen Display System</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-2 rounded-xl bg-white/[0.06] px-3.5 py-2 text-[12px] font-bold text-white/70 ring-1 ring-white/10 md:inline-flex">
              <Icon name="clock" className="h-4 w-4 text-sand-300" />
              <span className="tabular-nums">{clockText ?? "—"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400/10 px-3 py-2 text-[11.5px] font-extrabold text-emerald-300 ring-1 ring-emerald-400/20">
              <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-emerald-400" />
              {ar(totalActive)} تذكرة نشطة
            </span>
            <button
              type="button"
              onClick={() => void load()}
              className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.06] text-white/70 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white"
              aria-label="تحديث الآن"
            >
              <Icon name="refresh" className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-xl bg-white/[0.06] px-3.5 py-2 text-[12px] font-bold text-white/75 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white lg:inline-flex"
            >
              <Icon name="chart" className="h-4 w-4 text-sand-300" />
              لوحة المطعم
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6">
        {/* summary strip */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "تذاكر جديدة", v: grouped.new.length, c: "text-amber-300", b: "bg-amber-400" },
            { l: "قيد التحضير", v: grouped.preparing.length, c: "text-sky-300", b: "bg-sky-400" },
            { l: "جاهزة للتقديم", v: grouped.ready.length, c: "text-emerald-300", b: "bg-emerald-400" },
            {
              l: "أطول انتظار",
              v: totalActive > 0 ? `${ar(Math.max(...orders.map((o) => elapsedMinutes(o.created_at, now))))} د` : "—",
              c: "text-rose-300",
              b: "bg-rose-400",
            },
          ].map((s) => (
            <div key={s.l} className="flex items-center gap-3 rounded-2xl bg-white/[0.045] px-4 py-3.5 ring-1 ring-white/10">
              <span className={`h-8 w-1.5 rounded-full ${s.b}`} />
              <div>
                <p className="text-[11px] font-semibold text-white/50">{s.l}</p>
                <p className={`font-display text-xl font-black leading-tight ${s.c}`}>{s.v}</p>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl bg-rose-500/15 px-4 py-3 text-[12.5px] font-bold text-rose-200 ring-1 ring-rose-400/25">
            <Icon name="info" className="h-4 w-4" />
            {error}
          </div>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const list = grouped[col.key];
            return (
              <section key={col.key} className="rounded-[1.6rem] bg-white/[0.03] p-3 ring-1 ring-white/10 sm:p-4">
                <header className="mb-3 flex items-center justify-between px-1.5 pt-1">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                    <div>
                      <h2 className={`font-display text-[17px] font-extrabold ${col.headerText}`}>{col.label}</h2>
                      <p className="text-[10.5px] font-semibold text-white/40">{col.hint}</p>
                    </div>
                  </div>
                  <span className="grid h-8 min-w-8 place-items-center rounded-xl bg-white/[0.07] px-2 font-display text-sm font-extrabold text-white/80 ring-1 ring-white/10">
                    {ar(list.length)}
                  </span>
                </header>

                <div className="space-y-3">
                  {list.length === 0 && (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/[0.04] text-white/30">
                        <Icon name={col.key === "new" ? "receipt" : col.key === "preparing" ? "flame" : "bell"} className="h-5 w-5" />
                      </span>
                      <p className="mt-3 text-[12px] font-bold text-white/40">
                        {col.key === "new" ? "لا توجد طلبات جديدة" : col.key === "preparing" ? "لا شيء على النار الآن" : "لا تذاكر جاهزة"}
                      </p>
                    </div>
                  )}

                  {list.map((order) => {
                    const urgency = ticketUrgency(order.created_at, now);
                    const mins = elapsedMinutes(order.created_at, now);
                    const busyThis = Boolean(busy[order.code]);
                    const isFlash = flash === order.code;
                    const totalQty = order.items.reduce((s, i) => s + i.qty, 0);
                    return (
                      <article
                        key={order.code}
                        className={`overflow-hidden rounded-2xl bg-[#231712] shadow-xl shadow-black/25 ring-1 ${col.ring} ${
                          isFlash ? "animate-pulse ring-2 ring-sand-300" : ""
                        }`}
                      >
                        <div className={`bg-gradient-to-l ${col.cardAccent} to-transparent px-4 pb-3 pt-4`}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-display text-[19px] font-black tracking-wide text-sand-100">{order.code}</p>
                              <p className="mt-0.5 text-[11px] font-semibold text-white/45">استُلم {formatTime(order.created_at)}</p>
                            </div>
                            <span className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11.5px] font-extrabold ring-1 ${URGENCY_STYLES[urgency]}`}>
                              <Icon name="timer" className="h-3.5 w-3.5" />
                              {mins < 1 ? "الآن" : `${ar(mins)} د`}
                              {urgency === "late" && <span className="animate-soft-pulse">• متأخر</span>}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.07] px-2.5 py-1.5 text-[12px] font-extrabold text-white ring-1 ring-white/10">
                              <Icon name="table" className="h-3.5 w-3.5 text-sand-300" />
                              طاولة {ar(order.table_number)}
                            </span>
                            {order.customer_name && (
                              <span className="rounded-xl bg-white/[0.05] px-2.5 py-1.5 text-[11.5px] font-bold text-white/65">
                                {order.customer_name}
                              </span>
                            )}
                            <span className="rounded-xl bg-white/[0.05] px-2.5 py-1.5 text-[11.5px] font-bold text-white/65">
                              {ar(totalQty)} أصناف
                            </span>
                          </div>
                        </div>

                        <div className="border-t border-white/[0.06] px-4 py-3">
                          <ul className="space-y-2">
                            {order.items.map((it) => (
                              <li key={it.id} className="flex items-center gap-3">
                                <span className="grid h-7 min-w-7 place-items-center rounded-lg bg-sand-300 px-1.5 font-display text-[13px] font-black text-brand-950">
                                  {ar(it.qty)}
                                </span>
                                <span className="flex-1 text-[13.5px] font-bold leading-6 text-white/90">{it.name}</span>
                              </li>
                            ))}
                          </ul>

                          {order.notes && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-400/10 px-3 py-2.5 text-[11.5px] font-bold leading-5 text-amber-200 ring-1 ring-amber-400/20">
                              <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              <span>ملاحظات: {order.notes}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 border-t border-white/[0.06] bg-black/15 px-3 py-3">
                          <button
                            type="button"
                            disabled={busyThis}
                            onClick={() => void move(order, col.next.status)}
                            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-[13px] font-extrabold shadow-lg transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${col.next.className}`}
                          >
                            {busyThis ? <Icon name="refresh" className="h-4 w-4 animate-spin" /> : <Icon name={col.key === "new" ? "flame" : col.key === "preparing" ? "bell" : "check"} className="h-4 w-4" />}
                            {col.next.label}
                          </button>
                          <button
                            type="button"
                            disabled={busyThis}
                            onClick={() => void move(order, "cancelled")}
                            className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl bg-white/[0.05] text-white/40 ring-1 ring-white/10 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-50"
                            aria-label={`إلغاء الطلب ${order.code}`}
                            title="إلغاء الطلب"
                          >
                            <Icon name="x" className="h-4 w-4" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <p className="mt-6 text-center text-[11px] font-semibold text-white/30">
          شاشة المطبخ بتتحدّث تلقائيًا كل ٤ ثوانٍ • اضغط زر الإجراء لنقل التذكرة للمرحلة التالية
        </p>
      </main>
    </div>
  );
}
