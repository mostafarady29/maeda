import { STATUS_META, type OrderStatus } from "@/lib/format";

export function StatusBadge({ status, pulse = false }: { status: OrderStatus; pulse?: boolean }) {
  const meta = STATUS_META[status] ?? STATUS_META.new;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold ring-1 ring-inset ${meta.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot} ${pulse ? "animate-soft-pulse" : ""}`} />
      {meta.label}
    </span>
  );
}
