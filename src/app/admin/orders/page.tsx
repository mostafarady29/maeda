import Link from "next/link";
import { listOrders } from "@/lib/data";
import { ORDER_STATUSES, STATUS_META, ar, formatDate, formatEGP, formatTime, type OrderStatus } from "@/lib/format";
import { Icon } from "@/components/icons";
import { StatusBadge } from "@/components/StatusBadge";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";
import { RefreshButton } from "@/components/admin/RefreshButton";

export const dynamic = "force-dynamic";

export const metadata = { title: "إدارة الطلبات | مائدة" };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; date?: string }>;
}) {
  const sp = await searchParams;
  const status = ORDER_STATUSES.includes(sp.status as OrderStatus) ? (sp.status as string) : "all";
  const q = (sp.q ?? "").trim();
  const date = DATE_RE.test(sp.date ?? "") ? (sp.date as string) : "";

  // Base set = date + search filters (without status), so chips can show accurate counts.
  const base = listOrders({ date: date || undefined, q: q || undefined, limit: 300 });
  const counts: Record<string, number> = { all: base.length };
  for (const s of ORDER_STATUSES) counts[s] = 0;
  for (const o of base) counts[o.status] = (counts[o.status] ?? 0) + 1;
  const rows = status === "all" ? base : base.filter((o) => o.status === status);
  const shown = rows.slice(0, 80);

  const hasFilters = Boolean(q || date || status !== "all");
  const keep = (nextStatus: string) => {
    const p = new URLSearchParams();
    if (nextStatus !== "all") p.set("status", nextStatus);
    if (q) p.set("q", q);
    if (date) p.set("date", date);
    const s = p.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };

  const totalShown = rows.reduce((s, o) => s + (o.status === "cancelled" ? 0 : o.total), 0);

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11.5px] font-extrabold text-brand-700">إدارة الطلبات</p>
          <h1 className="mt-1 font-display text-[1.8rem] font-black leading-tight text-ink sm:text-[2rem]">كل طلبات المطعم في مكان واحد</h1>
          <p className="mt-1.5 text-[12.5px] font-semibold text-muted">تابع الطلبات الواردة من الطاولات وحدّث حالة كل طلب بضغطة واحدة.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <RefreshButton />
          <Link
            href="/kitchen"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-[12.5px] font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
          >
            <Icon name="chefHat" className="h-4 w-4" />
            شاشة المطبخ
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-3xl bg-white p-4 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80 sm:p-5">
        <div className="flex flex-col gap-3">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <Link
              href={keep("all")}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-extrabold transition ${
                status === "all" ? "bg-brand-700 text-white shadow-md shadow-brand-900/20" : "bg-surface text-ink/75 ring-1 ring-line hover:bg-brand-50"
              }`}
            >
              الكل
              <span className={`rounded-full px-1.5 text-[10px] ${status === "all" ? "bg-white/20" : "bg-white text-muted"}`}>{ar(counts.all)}</span>
            </Link>
            {ORDER_STATUSES.map((s) => (
              <Link
                key={s}
                href={keep(s)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-extrabold transition ${
                  status === s ? "bg-brand-700 text-white shadow-md shadow-brand-900/20" : "bg-surface text-ink/75 ring-1 ring-line hover:bg-brand-50"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_META[s].dot}`} />
                {STATUS_META[s].label}
                <span className={`rounded-full px-1.5 text-[10px] ${status === s ? "bg-white/20" : "bg-white text-muted"}`}>{ar(counts[s] ?? 0)}</span>
              </Link>
            ))}
          </div>

          <form method="get" action="/admin/orders" className="flex flex-wrap items-center gap-2 border-t border-line/60 pt-3">
            {status !== "all" && <input type="hidden" name="status" value={status} />}
            <label className="relative min-w-[190px] flex-1">
              <Icon name="search" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                defaultValue={q}
                placeholder="كود الطلب، اسم، طاولة…"
                className="h-10 w-full rounded-xl border border-line bg-surface pr-9 pl-3 text-[12px] font-semibold text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
            </label>
            <input
              type="date"
              name="date"
              defaultValue={date}
              className="h-10 rounded-xl border border-line bg-surface px-3 text-[12px] font-semibold text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              aria-label="فلترة بتاريخ اليوم"
            />
            <button type="submit" className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-[12px] font-extrabold text-white transition hover:bg-brand-900">
              <Icon name="filter" className="h-3.5 w-3.5" />
              تطبيق
            </button>
            {hasFilters && (
              <Link href="/admin/orders" className="inline-flex h-10 items-center rounded-xl px-3 text-[12px] font-extrabold text-brand-700 hover:bg-brand-50">
                مسح الفلاتر
              </Link>
            )}
          </form>
        </div>
      </div>

      {/* Table */}
      <section className="mt-5 overflow-hidden rounded-3xl bg-white shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 px-5 py-4 sm:px-6">
          <p className="text-[12.5px] font-bold text-ink">
            {ar(rows.length)} طلب
            <span className="font-semibold text-muted"> • إجمالي غير الملغي {formatEGP(totalShown)}</span>
          </p>
          <p className="text-[11px] font-semibold text-muted">
            {rows.length > shown.length ? `يتم عرض أحدث ${ar(shown.length)} طلبًا — استخدم الفلاتر لتضييق النتائج` : "مرتبة من الأحدث للأقدم"}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-right">
            <thead>
              <tr className="border-b border-line/70 bg-surface/60 text-[10.5px] font-extrabold text-muted">
                <th className="px-5 py-3 font-extrabold sm:px-6">الطلب</th>
                <th className="px-3 py-3 font-extrabold">الطاولة</th>
                <th className="px-3 py-3 font-extrabold">الأصناف</th>
                <th className="px-3 py-3 font-extrabold">الوقت</th>
                <th className="px-3 py-3 font-extrabold">الإجمالي</th>
                <th className="px-3 py-3 font-extrabold">الحالة</th>
                <th className="px-5 py-3 font-extrabold sm:px-6">تحديث الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {shown.map((o) => (
                <tr key={o.id} className="text-[12.5px] transition hover:bg-surface/50">
                  <td className="whitespace-nowrap px-5 py-3.5 sm:px-6">
                    <Link href={`/order/${o.code}`} className="font-display text-[13px] font-extrabold text-ink hover:text-brand-700">
                      {o.code}
                    </Link>
                    <p className="mt-0.5 text-[11px] font-semibold text-muted">{o.customer_name || "عميل الطاولة"}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-2.5 py-1.5 text-[11.5px] font-extrabold text-ink ring-1 ring-line">
                      <Icon name="table" className="h-3.5 w-3.5 text-brand-600" />
                      طاولة {ar(o.table_number)}
                    </span>
                  </td>
                  <td className="max-w-[300px] px-3 py-3.5">
                    <p className="truncate font-semibold text-ink/80">{o.items_summary ?? "—"}</p>
                    <p className="mt-0.5 text-[10.5px] font-semibold text-muted">{ar(o.items_count ?? 0)} أصناف</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <p className="font-bold text-ink/80">{formatTime(o.created_at)}</p>
                    <p className="mt-0.5 text-[10.5px] font-semibold text-muted">{formatDate(o.created_at, { withDay: true })}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-display text-[13px] font-black text-ink">{formatEGP(o.total)}</td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 sm:px-6">
                    <OrderStatusSelect code={o.code} status={o.status} />
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-surface text-2xl" aria-hidden="true">🔎</span>
                    <p className="mt-3 font-display text-base font-extrabold text-ink">لا توجد طلبات مطابقة</p>
                    <p className="mt-1 text-[12px] font-semibold text-muted">جرّب تغيير الفلتر أو امسح البحث لعرض كل الطلبات.</p>
                    {hasFilters && (
                      <Link href="/admin/orders" className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 text-[12px] font-extrabold text-white">
                        عرض كل الطلبات
                      </Link>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
