import Link from "next/link";
import { getActiveOrders, getStats, listTodayOrders } from "@/lib/data";
import { APP_TIME_ZONE, STATUS_META, ar, elapsedLabel, formatEGP, formatTime, type OrderStatus } from "@/lib/format";
import { Icon } from "@/components/icons";
import { StatusBadge } from "@/components/StatusBadge";
import { DishVisual } from "@/components/DishVisual";
import { RefreshButton } from "@/components/admin/RefreshButton";

export const dynamic = "force-dynamic";

function compact(n: number) {
  if (n <= 0) return "٠";
  return new Intl.NumberFormat("ar-EG", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export default function AdminOverviewPage() {
  const stats = getStats();
  const active = getActiveOrders();
  const recent = listTodayOrders(7);
  const now = Date.now();

  const dateLabel = new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: APP_TIME_ZONE,
  }).format(new Date());

  const maxRevenue = Math.max(...stats.week.map((w) => w.revenue), 1);
  const maxTopQty = Math.max(...stats.topItems.map((t) => t.qty), 1);
  const catTotal = stats.categorySales.reduce((s, c) => s + c.revenue, 0) || 1;
  const catColors = ["bg-brand-600", "bg-olive-500", "bg-sand-500", "bg-brand-300", "bg-olive-300", "bg-sand-300"];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11.5px] font-extrabold text-brand-700">مطعم زيتون • فرع وسط البلد</p>
          <h1 className="mt-1 font-display text-[1.8rem] font-black leading-tight text-ink sm:text-[2rem]">نظرة عامة على المطعم</h1>
          <p className="mt-1.5 text-[12.5px] font-semibold text-muted">{dateLabel} • آخر تحديث {formatTime(new Date().toISOString())}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <RefreshButton />
          <Link
            href="/kitchen"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-[12.5px] font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
          >
            <Icon name="chefHat" className="h-4 w-4" />
            فتح شاشة المطبخ
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="relative overflow-hidden rounded-3xl bg-white p-5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80">
          <div className="pointer-events-none absolute -left-6 -top-8 h-24 w-24 rounded-full bg-brand-100/60 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-[11.5px] font-bold text-muted">إيراد اليوم</p>
              <p className="mt-2 font-display text-[1.85rem] font-black leading-none text-ink">{ar(stats.todayRevenue)} <span className="text-sm font-extrabold text-muted">ج.م</span></p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand-50 text-brand-700">
              <Icon name="wallet" className="h-5 w-5" />
            </span>
          </div>
          <p className="relative mt-3 inline-flex items-center gap-1.5 rounded-full bg-olive-50 px-2.5 py-1 text-[10.5px] font-extrabold text-olive-700">
            <Icon name="trending" className="h-3.5 w-3.5" />
            إجمالي الأسبوع {formatEGP(stats.weekRevenue)}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-white p-5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11.5px] font-bold text-muted">طلبات اليوم</p>
              <p className="mt-2 font-display text-[1.85rem] font-black leading-none text-ink">
                {ar(stats.todayOrders)} <span className="text-sm font-extrabold text-muted">طلب</span>
              </p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-olive-100 text-olive-700">
              <Icon name="receipt" className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-[11px] font-semibold text-muted">
            <span className="font-extrabold text-olive-700">{ar(stats.servedToday)} تم تقديمها</span>
            {" • "}
            <span className="font-extrabold text-brand-700">{ar(stats.activeOrders)} قيد التنفيذ</span>
            {" • "}
            <span className={stats.todayCancelled > 0 ? "font-extrabold text-rose-600" : ""}>{ar(stats.todayCancelled)} ملغاة</span>
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-white p-5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[11.5px] font-bold text-muted">متوسط الفاتورة</p>
              <p className="mt-2 font-display text-[1.85rem] font-black leading-none text-ink">
                {ar(stats.avgTicket)} <span className="text-sm font-extrabold text-muted">ج.م</span>
              </p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sand-100 text-sand-600">
              <Icon name="chart" className="h-5 w-5" />
            </span>
          </div>
          <p className="mt-3 text-[11px] font-semibold text-muted">
            لكل طلب غير ملغي • <span className="font-extrabold text-ink">{ar(stats.menu.total)}</span> صنفًا في المنيو
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 to-brand-950 p-5 text-white shadow-xl shadow-brand-950/25">
          <div className="dots-warm-light pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-[11.5px] font-bold text-brand-100/80">طلبات نشطة الآن</p>
              <p className="mt-2 font-display text-[1.85rem] font-black leading-none">{ar(stats.activeOrders)} <span className="text-sm font-extrabold text-brand-100/70">قيد التنفيذ</span></p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 text-sand-200 ring-1 ring-white/15">
              <Icon name="bell" className="h-5 w-5" />
            </span>
          </div>
          <p className="relative mt-3 text-[11px] font-semibold text-brand-100/80">
            على <span className="font-extrabold text-white">{ar(stats.activeTables)}</span> طاولات مختلفة • تتحدّث مع شاشة المطبخ
          </p>
        </div>
      </div>

      {/* Chart + live orders */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="rounded-3xl bg-white p-5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[17px] font-extrabold text-ink">مبيعات آخر ٧ أيام</h2>
              <p className="mt-1 text-[11.5px] font-semibold text-muted">الإيراد اليومي (ج.م) بدون الطلبات الملغاة</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-left">
                <p className="text-[10.5px] font-bold text-muted">إجمالي الأسبوع</p>
                <p className="font-display text-lg font-black leading-tight text-brand-700">{formatEGP(stats.weekRevenue)}</p>
              </div>
              <span className="hidden h-9 w-px bg-line sm:block" />
              <div className="text-left">
                <p className="text-[10.5px] font-bold text-muted">الطلبات</p>
                <p className="font-display text-lg font-black leading-tight text-ink">{ar(stats.weekOrders)}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex h-[230px] items-end gap-3 sm:gap-5">
            {stats.week.map((w, i) => {
              const h = Math.max(8, Math.round((w.revenue / maxRevenue) * 168));
              const isToday = i === stats.week.length - 1;
              return (
                <div key={w.iso} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className={`text-[10.5px] font-extrabold tabular-nums ${isToday ? "text-brand-700" : "text-muted"}`}>{compact(w.revenue)}</span>
                  <div className="flex w-full flex-1 items-end justify-center">
                    <div
                      className={`w-full max-w-[42px] rounded-t-xl transition-all duration-500 ${
                        isToday
                          ? "bg-gradient-to-t from-brand-700 via-brand-500 to-brand-400 shadow-lg shadow-brand-900/20"
                          : "bg-gradient-to-t from-brand-200 to-brand-100 group-hover:from-brand-300 group-hover:to-brand-200"
                      }`}
                      style={{ height: `${h}px` }}
                      title={`${ar(w.orders)} طلب • ${formatEGP(w.revenue)}`}
                    />
                  </div>
                  <div className="text-center">
                    <p className={`text-[11.5px] font-extrabold ${isToday ? "text-brand-700" : "text-ink/70"}`}>{w.label}</p>
                    <p className="text-[10px] font-semibold text-muted">{ar(w.orders)} طلب</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col rounded-3xl bg-white p-5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[17px] font-extrabold text-ink">طلبات نشطة الآن</h2>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted">
                <span className="h-1.5 w-1.5 animate-soft-pulse rounded-full bg-emerald-500" />
                حيّة من شاشة المطبخ
              </p>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-extrabold text-brand-700">{ar(active.length)} تذاكر</span>
          </div>

          <div className="mt-4 flex-1 space-y-2.5">
            {active.length === 0 && (
              <div className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-[12px] font-semibold text-muted">
                لا توجد طلبات نشطة حاليًا — كل التذاكر مكتملة 🎉
              </div>
            )}
            {active.slice(0, 4).map((o) => {
              const qty = o.items.reduce((s, i) => s + i.qty, 0);
              return (
                <Link
                  key={o.id}
                  href={`/order/${o.code}`}
                  className="flex items-center gap-3 rounded-2xl bg-surface/70 px-3.5 py-3 ring-1 ring-line/70 transition hover:bg-brand-50/60 hover:ring-brand-200"
                >
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-[13px] font-black ${STATUS_META[o.status as OrderStatus].className}`}>
                    {ar(o.table_number)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[12.5px] font-extrabold text-ink">
                      {o.code}
                      <span className="text-[10.5px] font-semibold text-muted">طاولة {ar(o.table_number)} • {ar(qty)} أصناف</span>
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-semibold text-muted">{(o.items_summary ?? "").slice(0, 48)}</p>
                  </div>
                  <div className="shrink-0 text-left">
                    <StatusBadge status={o.status} pulse={o.status !== "ready"} />
                    <p className="mt-1 text-center text-[10px] font-bold text-muted">{elapsedLabel(o.created_at, now)}</p>
                  </div>
                </Link>
              );
            })}
          </div>

          <Link
            href="/kitchen"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-3 text-[12.5px] font-extrabold text-white transition hover:bg-brand-900"
          >
            <Icon name="chefHat" className="h-4 w-4 text-sand-300" />
            متابعة الطلبات على شاشة المطبخ
          </Link>
        </section>
      </div>

      {/* Top items + category sales */}
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-3xl bg-white p-5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[17px] font-extrabold text-ink">الأكثر مبيعًا هذا الأسبوع</h2>
              <p className="mt-1 text-[11.5px] font-semibold text-muted">أعلى ٥ أصناف من حيث الكمية المبيعة</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sand-100 text-sand-600">
              <Icon name="flame" className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {stats.topItems.map((t, i) => (
              <div key={t.name} className="flex items-center gap-3.5">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg font-display text-[12px] font-black ${i === 0 ? "bg-brand-700 text-white" : "bg-surface text-muted ring-1 ring-line"}`}>
                  {ar(i + 1)}
                </span>
                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl">
                  <DishVisual name={t.name} emoji={t.emoji} imageUrl={t.image_url} slug="" emojiClassName="text-xl" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-[13px] font-extrabold text-ink">{t.name}</p>
                    <p className="shrink-0 text-[11px] font-bold text-muted">
                      <span className="font-extrabold text-ink">{ar(t.qty)}</span> طبق • {formatEGP(t.revenue)}
                    </p>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface">
                    <div
                      className={`h-full rounded-full ${i === 0 ? "bg-gradient-to-l from-brand-700 to-brand-400" : "bg-gradient-to-l from-olive-500 to-olive-300"}`}
                      style={{ width: `${Math.max(10, Math.round((t.qty / maxTopQty) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
            {stats.topItems.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-[12px] font-semibold text-muted">لا توجد مبيعات بعد.</p>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[17px] font-extrabold text-ink">مبيعات الأقسام</h2>
              <p className="mt-1 text-[11.5px] font-semibold text-muted">توزيع الإيراد على أقسام المنيو • آخر ٧ أيام</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-olive-100 text-olive-700">
              <Icon name="grid" className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {stats.categorySales.map((c, i) => {
              const share = Math.round((c.revenue / catTotal) * 100);
              return (
                <div key={c.slug}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-[13px] font-extrabold text-ink">
                      <span className="text-base" aria-hidden="true">{c.emoji}</span>
                      {c.name}
                    </span>
                    <span className="text-[11.5px] font-bold text-muted">
                      {formatEGP(c.revenue)} • <span className="font-extrabold text-ink">{ar(share)}٪</span>
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
                      <div className={`h-full rounded-full ${catColors[i % catColors.length]}`} style={{ width: `${Math.max(4, share)}%` }} />
                    </div>
                    <span className="w-16 text-left text-[10.5px] font-bold text-muted">{ar(c.qty)} طبق</span>
                  </div>
                </div>
              );
            })}
            {stats.categorySales.length === 0 && (
              <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-[12px] font-semibold text-muted">لا توجد مبيعات بعد.</p>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 ring-1 ring-line/70">
            <span className="flex items-center gap-2 text-[12px] font-bold text-ink">
              <Icon name="tag" className="h-4 w-4 text-brand-600" />
              حالة المنيو: {ar(stats.menu.available)} صنف متاح
              {stats.menu.unavailable > 0 && <span className="text-rose-600">• {ar(stats.menu.unavailable)} غير متاح</span>}
            </span>
            <Link href="/admin/menu" className="shrink-0 text-[11.5px] font-extrabold text-brand-700 hover:text-brand-800">
              إدارة المنيو ←
            </Link>
          </div>
        </section>
      </div>

      {/* Today's latest orders */}
      <section className="mt-5 overflow-hidden rounded-3xl bg-white shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <div>
            <h2 className="font-display text-[17px] font-extrabold text-ink">أحدث طلبات اليوم</h2>
            <p className="mt-1 text-[11.5px] font-semibold text-muted">آخر {ar(recent.length)} طلبات وصلت من الطاولات</p>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-[11.5px] font-extrabold text-brand-700 transition hover:bg-brand-50"
          >
            كل الطلبات
            <Icon name="arrowLeft" className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-right">
            <thead>
              <tr className="border-y border-line/70 bg-surface/60 text-[10.5px] font-extrabold text-muted">
                <th className="px-5 py-3 font-extrabold sm:px-6">رقم الطلب</th>
                <th className="px-3 py-3 font-extrabold">الطاولة</th>
                <th className="px-3 py-3 font-extrabold">الأصناف</th>
                <th className="px-3 py-3 font-extrabold">الوقت</th>
                <th className="px-3 py-3 font-extrabold">الإجمالي</th>
                <th className="px-5 py-3 font-extrabold sm:px-6">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {recent.map((o) => (
                <tr key={o.id} className="text-[12.5px] transition hover:bg-surface/50">
                  <td className="whitespace-nowrap px-5 py-3.5 font-display font-extrabold text-ink sm:px-6">
                    <Link href={`/order/${o.code}`} className="hover:text-brand-700">{o.code}</Link>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-bold text-ink/80">طاولة {ar(o.table_number)}</td>
                  <td className="max-w-[280px] truncate px-3 py-3.5 font-semibold text-muted">{o.items_summary ?? "—"}</td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-semibold text-muted">{formatTime(o.created_at)}</td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-extrabold text-ink">{formatEGP(o.total)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 sm:px-6"><StatusBadge status={o.status as OrderStatus} /></td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[12.5px] font-semibold text-muted">لا توجد طلبات اليوم بعد.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
