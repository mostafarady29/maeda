"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MenuItemRow, MenuSection } from "@/lib/data";
import { ar, formatEGP, minutesText } from "@/lib/format";
import { ZaytoonLogo } from "@/components/Logo";
import { Icon } from "@/components/icons";
import { DishVisual } from "@/components/DishVisual";

const CART_KEY = "maeda_cart_v1";

type CartMap = Record<number, number>;

function loadCart(): CartMap {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const out: CartMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      const id = Number(k);
      const qty = Number(v);
      if (Number.isInteger(id) && Number.isInteger(qty) && qty > 0) out[id] = Math.min(20, qty);
    }
    return out;
  } catch {
    return {};
  }
}

export function MenuClient({ sections, table }: { sections: MenuSection[]; table: number }) {
  const router = useRouter();
  const allItems = useMemo(() => sections.flatMap((s) => s.items), [sections]);
  const itemById = useMemo(() => new Map<number, MenuItemRow>(allItems.map((i) => [i.id, i])), [allItems]);

  const [cart, setCart] = useState<CartMap>({});
  const [hydrated, setHydrated] = useState(false);
  const [activeSlug, setActiveSlug] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Load persisted cart once.
  useEffect(() => {
    setCart(loadCart());
    setHydrated(true);
  }, []);

  // Persist cart after hydration.
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* storage may be blocked in private mode */
    }
  }, [cart, hydrated]);

  // Lock scroll when the mobile sheet is open.
  useEffect(() => {
    document.body.style.overflow = sheetOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  // Drop cart lines that no longer exist / became unavailable.
  useEffect(() => {
    if (!hydrated) return;
    setCart((prev) => {
      let changed = false;
      const next: CartMap = {};
      for (const [k, qty] of Object.entries(prev)) {
        const item = itemById.get(Number(k));
        if (item && item.available === 1) next[Number(k)] = qty;
        else changed = true;
      }
      return changed ? next : prev;
    });
  }, [hydrated, itemById]);

  const cartLines = useMemo(
    () =>
      Object.entries(cart)
        .map(([k, qty]) => ({ item: itemById.get(Number(k)), qty }))
        .filter((l): l is { item: MenuItemRow; qty: number } => Boolean(l.item))
        .sort((a, b) => a.item.id - b.item.id),
    [cart, itemById]
  );
  const totalQty = cartLines.reduce((s, l) => s + l.qty, 0);
  const subtotal = cartLines.reduce((s, l) => s + l.qty * l.item.price, 0);

  function add(id: number) {
    setError(null);
    setCart((prev) => {
      const cur = prev[id] ?? 0;
      if (cur >= 20) return prev;
      return { ...prev, [id]: cur + 1 };
    });
  }

  function dec(id: number) {
    setCart((prev) => {
      const cur = prev[id] ?? 0;
      if (cur <= 1) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: cur - 1 };
    });
  }

  function remove(id: number) {
    setCart((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function jumpTo(slug: string) {
    setActiveSlug(slug);
    if (slug === "all") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = sectionRefs.current[slug];
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 132;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  const normalizedQuery = query.trim();
  const visibleSections = sections
    .filter((s) => activeSlug === "all" || s.slug === activeSlug)
    .map((s) => ({
      ...s,
      items: normalizedQuery
        ? s.items.filter(
            (i) =>
              i.name.includes(normalizedQuery) ||
              i.description.includes(normalizedQuery) ||
              s.name.includes(normalizedQuery)
          )
        : s.items,
    }))
    .filter((s) => s.items.length > 0);

  const visibleCount = visibleSections.reduce((sum, s) => sum + s.items.length, 0);

  async function submitOrder() {
    if (cartLines.length === 0) {
      setError("أضف صنفًا واحدًا على الأقل قبل إرسال الطلب.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table,
          items: cartLines.map((l) => ({ id: l.item.id, qty: l.qty })),
          name: customerName,
          notes,
        }),
      });
      const data = (await res.json()) as { order?: { code: string }; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error ?? "تعذر إرسال الطلب — حاول مرة أخرى.");
        setSubmitting(false);
        return;
      }
      try {
        localStorage.removeItem(CART_KEY);
      } catch {
        /* ignore */
      }
      setCart({});
      setSheetOpen(false);
      router.push(`/order/${data.order.code}`);
    } catch {
      setError("تعذر الاتصال بالخادم — تأكد من الإنترنت وحاول مرة أخرى.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface pb-28 lg:pb-0">
      {/* ============================== HEADER ============================== */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-surface/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[64px] w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <ZaytoonLogo href="/" compact />
            <span className="hidden items-center gap-1.5 rounded-full bg-olive-100 px-3 py-1.5 text-[11px] font-extrabold text-olive-800 sm:inline-flex">
              <Icon name="table" className="h-3.5 w-3.5" />
              طاولة {ar(table)}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-olive-700 ring-1 ring-line sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-olive-500" />
              المطبخ مفتوح الآن
            </span>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="relative grid h-10 w-10 place-items-center rounded-xl bg-white text-ink shadow-sm ring-1 ring-line transition hover:bg-brand-50 lg:hidden"
              aria-label="عرض السلة"
            >
              <Icon name="bag" className="h-5 w-5" />
              {hydrated && totalQty > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-700 px-1 text-[10px] font-extrabold text-white">
                  {ar(totalQty)}
                </span>
              )}
            </button>
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-muted transition hover:bg-white hover:text-brand-700 sm:inline-flex"
            >
              <Icon name="home" className="h-4 w-4" />
              عن مائدة
            </Link>
          </div>
        </div>
      </header>

      {/* ============================== RESTAURANT HERO ============================== */}
      <section className="relative overflow-hidden border-b border-line/70 bg-gradient-to-l from-brand-50 via-surface to-olive-50">
        <div className="dots-warm absolute inset-0 opacity-40" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="hidden h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-olive-500 to-olive-800 text-white shadow-xl shadow-olive-900/25 sm:grid">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8" aria-hidden="true">
                <path d="M4 19c5-1 11-5 14-14" />
                <ellipse cx="15.5" cy="12.2" rx="2.4" ry="3" transform="rotate(35 15.5 12.2)" fill="currentColor" stroke="none" />
                <ellipse cx="19.5" cy="7.5" rx="2" ry="2.6" transform="rotate(35 19.5 7.5)" fill="currentColor" stroke="none" />
              </svg>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-black text-ink sm:text-[1.75rem]">مطعم زيتون</h1>
                <span className="rounded-full bg-white px-2.5 py-1 text-[10.5px] font-extrabold text-brand-700 ring-1 ring-brand-100">مطبخ شامي على الفحم</span>
              </div>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-muted">
                <span className="inline-flex items-center gap-1.5"><Icon name="pin" className="h-3.5 w-3.5 text-brand-600" /> ١٢ شارع طلعت حرب، وسط البلد، القاهرة</span>
                <span className="inline-flex items-center gap-1.5"><Icon name="clock" className="h-3.5 w-3.5 text-brand-600" /> يوميًا ١٢ ظهرًا – ٢ بعد منتصف الليل</span>
                <span className="inline-flex items-center gap-1.5"><Icon name="star" className="h-3.5 w-3.5 text-sand-500" /> ٤٫٩ (١٬٢٤٠ تقييم)</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white/80 p-3 pr-4 ring-1 ring-line backdrop-blur">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-700 text-white">
              <Icon name="qr" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-muted">أنت تطلب الآن من</p>
              <p className="font-display text-sm font-extrabold text-ink">طاولة {ar(table)} • طلب من الموبايل</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== CATEGORY BAR ============================== */}
      <div className="sticky top-[64px] z-30 border-b border-line/70 bg-surface/95 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => jumpTo("all")}
              className={`shrink-0 rounded-full px-4 py-2 text-[12.5px] font-extrabold transition ${
                activeSlug === "all" ? "bg-brand-700 text-white shadow-md shadow-brand-900/20" : "bg-white text-muted ring-1 ring-line hover:text-ink"
              }`}
            >
              الكل
            </button>
            {sections.map((s) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => jumpTo(s.slug)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-extrabold transition ${
                  activeSlug === s.slug ? "bg-brand-700 text-white shadow-md shadow-brand-900/20" : "bg-white text-ink/80 ring-1 ring-line hover:bg-brand-50"
                }`}
              >
                <span aria-hidden="true">{s.emoji}</span>
                {s.name}
                <span className={`rounded-full px-1.5 text-[10px] ${activeSlug === s.slug ? "bg-white/20 text-white" : "bg-surface text-muted"}`}>
                  {ar(s.items.length)}
                </span>
              </button>
            ))}
          </div>
          <label className="relative hidden w-56 shrink-0 md:block">
            <Icon name="search" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="دوّر على طبق…"
              className="h-10 w-full rounded-full border border-line bg-white pr-9 pl-4 text-[12.5px] font-semibold text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-300 focus:ring-4 focus:ring-brand-100"
            />
          </label>
        </div>
      </div>

      {/* ============================== MENU + CART ============================== */}
      <main className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          {/* mobile search */}
          <label className="relative mb-5 block md:hidden">
            <Icon name="search" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="دوّر على طبق…"
              className="h-11 w-full rounded-2xl border border-line bg-white pr-10 pl-4 text-[13px] font-semibold text-ink outline-none focus:border-brand-300 focus:ring-4 focus:ring-brand-100"
            />
          </label>

          {visibleSections.length === 0 && (
            <div className="rounded-3xl border border-dashed border-line bg-white/70 px-6 py-16 text-center">
              <span className="text-4xl" aria-hidden="true">🔍</span>
              <p className="mt-3 font-display text-lg font-extrabold text-ink">مفيش نتائج لـ «{normalizedQuery}»</p>
              <p className="mt-1 text-sm text-muted">جرّب كلمة تانية أو استعرض كل الأقسام.</p>
              <button type="button" onClick={() => { setQuery(""); setActiveSlug("all"); }} className="mt-4 rounded-xl bg-brand-700 px-5 py-2.5 text-xs font-extrabold text-white">
                عرض كل المنيو
              </button>
            </div>
          )}

          {visibleSections.map((section, si) => (
            <section
              key={section.slug}
              ref={(el) => {
                sectionRefs.current[section.slug] = el;
              }}
              className={si === 0 ? "" : "mt-10"}
            >
              <div className="mb-4 flex items-end justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-xl shadow-sm ring-1 ring-line" aria-hidden="true">
                    {section.emoji}
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-black text-ink">{section.name}</h2>
                    <p className="text-[12px] font-semibold text-muted">{section.tagline}</p>
                  </div>
                </div>
                <span className="hidden shrink-0 text-[11px] font-bold text-muted sm:block">{ar(section.items.length)} أصناف</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {section.items.map((item) => {
                  const qty = hydrated ? cart[item.id] ?? 0 : 0;
                  const unavailable = item.available !== 1;
                  return (
                    <article
                      key={item.id}
                      className={`group flex flex-col overflow-hidden rounded-3xl border border-line/80 bg-white shadow-[0_12px_34px_-28px_rgba(36,22,17,0.5)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-28px_rgba(154,51,28,0.42)] ${
                        unavailable ? "opacity-60 grayscale-[0.4]" : ""
                      }`}
                    >
                      <div className="relative h-44 overflow-hidden">
                        <div className="h-full w-full transition duration-500 group-hover:scale-[1.04]">
                          <DishVisual name={item.name} emoji={item.emoji} imageUrl={item.image_url} slug={item.category_slug} emojiClassName="text-6xl" />
                        </div>
                        <div className="absolute right-3 top-3 flex flex-wrap gap-1.5">
                          {item.badge && (
                            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] font-extrabold text-brand-700 shadow-sm backdrop-blur">
                              {item.badge}
                            </span>
                          )}
                          {item.featured === 1 && (
                            <span className="rounded-full bg-sand-400 px-2.5 py-1 text-[10.5px] font-extrabold text-brand-950 shadow-sm">
                              ⭐ مميز
                            </span>
                          )}
                        </div>
                        {unavailable && (
                          <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1.5 text-center text-[11px] font-extrabold text-white">
                            غير متوفر حاليًا
                          </span>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-display text-[16.5px] font-extrabold leading-snug text-ink">{item.name}</h3>
                          <span className="shrink-0 font-display text-[15px] font-black text-brand-700">{formatEGP(item.price)}</span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 flex-1 text-[12.5px] leading-6 text-muted">{item.description}</p>

                        <div className="mt-3.5 flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted">
                            <Icon name="clock" className="h-3.5 w-3.5 text-olive-600" />
                            {minutesText(item.prep_minutes)}
                          </span>

                          {unavailable ? (
                            <span className="rounded-xl bg-surface px-3.5 py-2 text-[11.5px] font-bold text-muted">نفد اليوم</span>
                          ) : qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => add(item.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-[12.5px] font-extrabold text-white shadow-md shadow-brand-900/20 transition hover:bg-brand-800 active:scale-95"
                            >
                              <Icon name="plus" className="h-4 w-4" />
                              أضف للسلة
                            </button>
                          ) : (
                            <div className="inline-flex items-center rounded-xl bg-brand-700 p-1 text-white shadow-md shadow-brand-900/20">
                              <button type="button" onClick={() => add(item.id)} className="grid h-7 w-7 place-items-center rounded-lg transition hover:bg-white/15 active:scale-90" aria-label="زيادة الكمية">
                                <Icon name="plus" className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-7 text-center text-sm font-extrabold">{ar(qty)}</span>
                              <button type="button" onClick={() => dec(item.id)} className="grid h-7 w-7 place-items-center rounded-lg transition hover:bg-white/15 active:scale-90" aria-label="تقليل الكمية">
                                <Icon name="minus" className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}

          {visibleSections.length > 0 && (
            <p className="mt-10 text-center text-[11.5px] font-semibold text-muted">
              الأسعار شاملة الضريبة • الصور تعبيرية والأطباق تُحضَّر طازجة عند الطلب • {ar(visibleCount)} صنفًا معروضًا
            </p>
          )}
        </div>

        {/* ============================== DESKTOP CART ============================== */}
        <aside className="hidden lg:block">
          <div className="sticky top-[132px]">
            <CartPanel
              table={table}
              lines={cartLines}
              totalQty={totalQty}
              subtotal={subtotal}
              customerName={customerName}
              setCustomerName={setCustomerName}
              notes={notes}
              setNotes={setNotes}
              submitting={submitting}
              error={error}
              onAdd={add}
              onDec={dec}
              onRemove={remove}
              onSubmit={submitOrder}
            />
          </div>
        </aside>
      </main>

      {/* ============================== MOBILE BOTTOM BAR ============================== */}
      {hydrated && totalQty > 0 && !sheetOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3 lg:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-ink p-2 pr-4 text-white shadow-2xl shadow-black/30">
            <div className="flex items-center gap-3">
              <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-brand-600">
                <Icon name="bag" className="h-5 w-5" />
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-sand-300 px-1 text-[10px] font-black text-brand-950">
                  {ar(totalQty)}
                </span>
              </span>
              <div>
                <p className="text-[11px] font-semibold text-white/60">إجمالي طلبك</p>
                <p className="font-display text-sm font-extrabold">{formatEGP(subtotal)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[12.5px] font-extrabold text-ink transition active:scale-95"
            >
              عرض السلة
              <Icon name="arrowLeft" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ============================== MOBILE SHEET ============================== */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="سلة الطلبات">
          <button type="button" aria-label="إغلاق السلة" onClick={() => setSheetOpen(false)} className="animate-fade-in absolute inset-0 bg-ink/55 backdrop-blur-sm" />
          <div className="animate-slide-up absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-[1.8rem] bg-surface p-4 shadow-2xl">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-line" />
            <div className="mx-auto max-w-xl">
              <CartPanel
                table={table}
                lines={cartLines}
                totalQty={totalQty}
                subtotal={subtotal}
                customerName={customerName}
                setCustomerName={setCustomerName}
                notes={notes}
                setNotes={setNotes}
                submitting={submitting}
                error={error}
                onAdd={add}
                onDec={dec}
                onRemove={remove}
                onSubmit={submitOrder}
                onClose={() => setSheetOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  CartPanel                                 */
/* -------------------------------------------------------------------------- */

function CartPanel({
  table,
  lines,
  totalQty,
  subtotal,
  customerName,
  setCustomerName,
  notes,
  setNotes,
  submitting,
  error,
  onAdd,
  onDec,
  onRemove,
  onSubmit,
  onClose,
}: {
  table: number;
  lines: { item: MenuItemRow; qty: number }[];
  totalQty: number;
  subtotal: number;
  customerName: string;
  setCustomerName: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
  submitting: boolean;
  error: string | null;
  onAdd: (id: number) => void;
  onDec: (id: number) => void;
  onRemove: (id: number) => void;
  onSubmit: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line/80 bg-white shadow-[0_18px_50px_-34px_rgba(36,22,17,0.55)]">
      <div className="flex items-center justify-between gap-3 border-b border-line/70 bg-gradient-to-l from-brand-50 to-white px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-700 text-white shadow-md shadow-brand-900/25">
            <Icon name="bag" className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-[16px] font-extrabold text-ink">طلبك</p>
            <p className="text-[11px] font-bold text-muted">طاولة {ar(table)} • {totalQty > 0 ? `${ar(totalQty)} أصناف` : "السلة فاضية"}</p>
          </div>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-xl bg-white text-muted ring-1 ring-line transition hover:text-ink" aria-label="إغلاق">
            <Icon name="x" className="h-4 w-4" />
          </button>
        )}
      </div>

      {lines.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-brand-50 text-3xl" aria-hidden="true">🍽️</div>
          <p className="mt-4 font-display text-base font-extrabold text-ink">لسه محطّتش حاجة في السلة</p>
          <p className="mx-auto mt-1.5 max-w-[230px] text-xs leading-6 text-muted">
            اتفرّج على المنيو، دوس «أضف للسلة» على الأطباق اللي تعجبك، وبعدين ابعت طلبك للمطبخ مباشرة.
          </p>
        </div>
      ) : (
        <>
          <div className="max-h-[290px] space-y-1 overflow-y-auto px-3 py-3">
            {lines.map(({ item, qty }) => (
              <div key={item.id} className="flex items-center gap-2.5 rounded-2xl px-2 py-2 transition hover:bg-surface">
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl">
                  <DishVisual name={item.name} emoji={item.emoji} imageUrl={item.image_url} slug={item.category_slug} emojiClassName="text-lg" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-extrabold text-ink">{item.name}</p>
                  <p className="mt-0.5 text-[10.5px] font-bold text-muted">
                    <span className="text-brand-700">{formatEGP(item.price * qty)}</span>
                    <span className="font-semibold"> • {formatEGP(item.price)} للطبق</span>
                  </p>
                </div>
                <div className="inline-flex shrink-0 items-center rounded-lg bg-surface p-0.5 ring-1 ring-line">
                  <button type="button" onClick={() => onAdd(item.id)} className="grid h-6 w-6 place-items-center rounded-md text-ink transition hover:bg-white" aria-label="زيادة">
                    <Icon name="plus" className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center text-xs font-extrabold">{ar(qty)}</span>
                  {qty > 1 ? (
                    <button type="button" onClick={() => onDec(item.id)} className="grid h-6 w-6 place-items-center rounded-md text-ink transition hover:bg-white" aria-label="تقليل">
                      <Icon name="minus" className="h-3 w-3" />
                    </button>
                  ) : (
                    <button type="button" onClick={() => onRemove(item.id)} className="grid h-6 w-6 place-items-center rounded-md text-rose-600 transition hover:bg-white" aria-label="حذف">
                      <Icon name="trash" className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t border-line/70 px-5 py-4">
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold text-muted">الاسم (اختياري)</span>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  maxLength={40}
                  placeholder="مثال: أحمد"
                  className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-[12px] font-semibold text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-bold text-muted">ملاحظات للمطبخ</span>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={300}
                  placeholder="بدون بصل، حار…"
                  className="h-10 w-full rounded-xl border border-line bg-surface px-3 text-[12px] font-semibold text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
                />
              </label>
            </div>

            <div className="flex items-center justify-between text-[12.5px] font-bold text-muted">
              <span>المجموع الفرعي</span>
              <span className="text-ink">{formatEGP(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-muted">
              <span>الضريبة والخدمة</span>
              <span className="text-olive-700">مشمولة في الأسعار</span>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-line pt-3">
              <span className="font-display text-sm font-extrabold text-ink">الإجمالي</span>
              <span className="font-display text-xl font-black text-brand-700">{formatEGP(subtotal)}</span>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-[11.5px] font-bold leading-5 text-rose-700 ring-1 ring-rose-200">
                <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={onSubmit}
              disabled={submitting || lines.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 px-5 py-3.5 text-sm font-extrabold text-white shadow-xl shadow-brand-900/25 transition hover:bg-brand-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Icon name="refresh" className="h-4.5 w-4.5 animate-spin" />
                  جاري إرسال الطلب…
                </>
              ) : (
                <>
                  <Icon name="send" className="h-4.5 w-4.5" />
                  إرسال الطلب للمطبخ
                </>
              )}
            </button>
            <p className="flex items-center justify-center gap-1.5 text-center text-[10.5px] font-semibold text-muted">
              <Icon name="info" className="h-3.5 w-3.5" />
              الدفع يكون مع الجرسون بعد تقديم الطلب — بدون دفع أونلاين.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
