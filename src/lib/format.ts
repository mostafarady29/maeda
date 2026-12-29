export type OrderStatus = "new" | "preparing" | "ready" | "served" | "cancelled";

export const ORDER_STATUSES: OrderStatus[] = ["new", "preparing", "ready", "served", "cancelled"];

export const STATUS_META: Record<
  OrderStatus,
  { label: string; customerLabel: string; className: string; dot: string; bar: string }
> = {
  new: {
    label: "جديد",
    customerLabel: "تم استلام الطلب",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
    bar: "bg-amber-400",
  },
  preparing: {
    label: "قيد التحضير",
    customerLabel: "قيد التحضير",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
  },
  ready: {
    label: "جاهز للتقديم",
    customerLabel: "جاهز — في الطريق لطاولتك",
    className: "bg-brand-50 text-brand-700 ring-brand-200",
    dot: "bg-brand-500",
    bar: "bg-brand-500",
  },
  served: {
    label: "تم التقديم",
    customerLabel: "تم التقديم — بالهنا والشفا",
    className: "bg-olive-100 text-olive-800 ring-olive-200",
    dot: "bg-olive-500",
    bar: "bg-olive-500",
  },
  cancelled: {
    label: "ملغي",
    customerLabel: "تم إلغاء الطلب",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
    bar: "bg-rose-400",
  },
};

/** Next step in the kitchen workflow. */
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  new: "preparing",
  preparing: "ready",
  ready: "served",
};

export const NEXT_ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  new: "ابدأ التحضير",
  preparing: "جاهز للتقديم",
  ready: "تم التقديم",
};

/**
 * All displayed clock times are pinned to Cairo time so server-rendered HTML
 * (e.g. on UTC hosts like Render) always matches what the browser renders.
 */
export const APP_TIME_ZONE = "Africa/Cairo";

export function ar(n: number) {
  return new Intl.NumberFormat("ar-EG").format(n);
}

export function formatEGP(n: number) {
  return `${ar(n)} ج.م`;
}

export function minutesText(n: number) {
  if (n === 1) return "دقيقة";
  if (n === 2) return "دقيقتين";
  if (n >= 3 && n <= 10) return `${ar(n)} دقائق`;
  return `${ar(n)} دقيقة`;
}

export function formatTime(iso: string) {
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: APP_TIME_ZONE,
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function formatDate(iso: string, opts: { withDay?: boolean } = {}) {
  try {
    return new Intl.DateTimeFormat("ar-EG", {
      day: "numeric",
      month: "long",
      ...(opts.withDay ? { weekday: "long" } : {}),
      timeZone: APP_TIME_ZONE,
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function formatDateTime(iso: string) {
  return `${formatDate(iso)} • ${formatTime(iso)}`;
}

export function dayKeyLocal(d: Date | string) {
  const dt = typeof d === "string" ? new Date(d) : d;
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export function elapsedMinutes(iso: string, nowMs: number) {
  return Math.max(0, Math.floor((nowMs - new Date(iso).getTime()) / 60000));
}

export function elapsedLabel(iso: string, nowMs: number) {
  const mins = elapsedMinutes(iso, nowMs);
  if (mins < 1) return "الآن";
  if (mins < 60) return `منذ ${ar(mins)} د`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `منذ ${ar(h)} س` : `منذ ${ar(h)} س ${ar(m)} د`;
}

/** Kitchen urgency: how overdue is a ticket (in minutes). */
export function ticketUrgency(iso: string, nowMs: number): "fresh" | "warn" | "late" {
  const m = elapsedMinutes(iso, nowMs);
  if (m >= 15) return "late";
  if (m >= 8) return "warn";
  return "fresh";
}
