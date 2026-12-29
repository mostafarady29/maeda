"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { Icon } from "@/components/icons";

const NAV = [
  { href: "/admin", label: "نظرة عامة", icon: "grid", exact: true },
  { href: "/admin/orders", label: "الطلبات", icon: "receipt", exact: false },
  { href: "/admin/menu", label: "إدارة المنيو", icon: "utensils", exact: false },
  { href: "/admin/tables", label: "أكواد QR للطاولات", icon: "qr", exact: false },
];

const QUICK = [
  { href: "/kitchen", label: "شاشة المطبخ", icon: "chefHat" },
  { href: "/menu?table=5", label: "منيو العميل", icon: "eye" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string, exact: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(href + "/"));

  return (
    <div className="min-h-screen bg-surface lg:grid lg:grid-cols-[264px_1fr]">
      {/* ============================== SIDEBAR (desktop) ============================== */}
      <aside className="sticky top-0 hidden h-screen flex-col overflow-y-auto border-l border-line/70 bg-white lg:flex">
        <div className="px-5 pb-5 pt-6">
          <Logo />
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[10.5px] font-extrabold text-brand-700">
            لوحة تحكم المطعم
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          <p className="mb-2 px-3 text-[10.5px] font-bold text-muted/80">القائمة الرئيسية</p>
          {NAV.map((n) => {
            const active = isActive(n.href, n.exact);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-[13.5px] font-bold transition ${
                  active
                    ? "bg-brand-700 text-white shadow-lg shadow-brand-900/20"
                    : "text-ink/75 hover:bg-surface hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon name={n.icon} className={`h-[18px] w-[18px] ${active ? "text-white" : "text-brand-600"}`} />
                  {n.label}
                </span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-sand-300" />}
              </Link>
            );
          })}

          <p className="mb-2 mt-6 px-3 text-[10.5px] font-bold text-muted/80">روابط سريعة</p>
          {QUICK.map((q) => (
            <Link
              key={q.href}
              href={q.href}
              className="flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-[13.5px] font-bold text-ink/75 transition hover:bg-surface hover:text-ink"
            >
              <span className="flex items-center gap-3">
                <Icon name={q.icon} className="h-[18px] w-[18px] text-olive-600" />
                {q.label}
              </span>
              <Icon name="external" className="h-3.5 w-3.5 text-muted/70" />
            </Link>
          ))}
        </nav>

        <div className="m-3 rounded-2xl bg-gradient-to-br from-olive-50 to-brand-50 p-4 ring-1 ring-line/70">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-olive-500 to-olive-800 text-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4.5 w-4.5" aria-hidden="true">
                <path d="M4 19c5-1 11-5 14-14" />
              </svg>
            </span>
            <div>
              <p className="font-display text-[13px] font-extrabold text-ink">مطعم زيتون</p>
              <p className="text-[10.5px] font-semibold text-muted">فرع وسط البلد • ١٢ طاولة</p>
            </div>
          </div>
          <p className="mt-3 text-[10.5px] leading-5 font-semibold text-muted">
            نسخة تجريبية للعرض — البيانات محفوظة محليًا على SQLite وبتتحدث لحظيًا مع كل طلب.
          </p>
        </div>
      </aside>

      {/* ============================== MOBILE HEADER ============================== */}
      <div className="sticky top-0 z-40 border-b border-line/70 bg-white/95 backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <Logo />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl bg-surface text-ink ring-1 ring-line"
            aria-label="فتح القائمة"
            aria-expanded={open}
          >
            <Icon name={open ? "x" : "menu"} className="h-5 w-5" />
          </button>
        </div>
        {open && (
          <nav className="animate-fade-in space-y-1 border-t border-line/70 bg-white px-3 py-3">
            {[...NAV, ...QUICK].map((n) => {
              const active = "exact" in n ? isActive(n.href, Boolean(n.exact)) : false;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-bold ${
                    active ? "bg-brand-700 text-white" : "text-ink/80 hover:bg-surface"
                  }`}
                >
                  <Icon name={n.icon} className="h-4 w-4" />
                  {n.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      {/* ============================== CONTENT ============================== */}
      <div className="min-w-0">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
