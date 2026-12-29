"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUSES, STATUS_META, type OrderStatus } from "@/lib/format";
import { Icon } from "@/components/icons";

const SELECT_TONE: Record<OrderStatus, string> = {
  new: "bg-amber-50 text-amber-800 ring-amber-200",
  preparing: "bg-sky-50 text-sky-700 ring-sky-200",
  ready: "bg-brand-50 text-brand-700 ring-brand-200",
  served: "bg-olive-100 text-olive-800 ring-olive-200",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
};

export function OrderStatusSelect({ code, status }: { code: string; status: OrderStatus }) {
  const router = useRouter();
  const [value, setValue] = useState<OrderStatus>(status);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValue(status);
  }, [status]);

  async function change(next: OrderStatus) {
    if (next === value || pending) return;
    const prev = value;
    setValue(next);
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error ?? "تعذّر تحديث الحالة");
        setValue(prev);
        return;
      }
      router.refresh();
    } catch {
      setError("تعذّر الاتصال بالخادم");
      setValue(prev);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="relative inline-flex items-center">
      <select
        value={value}
        disabled={pending}
        onChange={(e) => void change(e.target.value as OrderStatus)}
        className={`h-9 appearance-none rounded-xl pr-3 pl-7 text-[11.5px] font-extrabold ring-1 ring-inset outline-none transition disabled:opacity-60 ${SELECT_TONE[value]}`}
        aria-label={`تغيير حالة الطلب ${code}`}
        title={error ?? "تغيير حالة الطلب"}
      >
        {ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_META[s].label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute left-2 opacity-70">
        {pending ? <Icon name="refresh" className="h-3.5 w-3.5 animate-spin" /> : <Icon name="chevronDown" className="h-3.5 w-3.5" />}
      </span>
    </div>
  );
}
