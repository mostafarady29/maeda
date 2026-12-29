import Link from "next/link";
import { Logo } from "./Logo";
import { Icon } from "./icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-surface/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 text-sm font-semibold text-muted lg:flex">
          <Link className="transition hover:text-brand-700" href="/#features">المميزات</Link>
          <Link className="transition hover:text-brand-700" href="/#how">كيف يعمل</Link>
          <Link className="transition hover:text-brand-700" href="/#menu">المنيو الحي</Link>
          <Link className="transition hover:text-brand-700" href="/#dashboard">لوحة المطعم</Link>
          <Link className="transition hover:text-brand-700" href="/#pricing">الأسعار</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="hidden items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-brand-50 sm:inline-flex"
          >
            <Icon name="chart" className="h-4 w-4 text-brand-600" />
            لوحة المطعم
          </Link>
          <Link
            href="/menu?table=5"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
          >
            <Icon name="qr" className="h-4 w-4" />
            جرّب المنيو
          </Link>
        </div>
      </div>
    </header>
  );
}
