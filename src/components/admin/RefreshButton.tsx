"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "@/components/icons";

export function RefreshButton({ label = "تحديث البيانات" }: { label?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-[12.5px] font-extrabold text-ink shadow-sm transition hover:border-brand-200 hover:bg-brand-50 disabled:opacity-60"
    >
      <Icon name="refresh" className={`h-4 w-4 text-brand-600 ${pending ? "animate-spin" : ""}`} />
      {pending ? "جاري التحديث…" : label}
    </button>
  );
}
