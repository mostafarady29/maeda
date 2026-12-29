import Link from "next/link";
import { getOrderByCode } from "@/lib/data";
import { OrderTracker } from "@/components/order/OrderTracker";
import { ZaytoonLogo } from "@/components/Logo";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "تتبّع الطلب | زيتون — مائدة",
};

export default async function OrderPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const order = getOrderByCode(decodeURIComponent(code));

  if (!order) {
    return (
      <div className="flex min-h-screen flex-col bg-surface">
        <header className="border-b border-line/70 bg-surface/90">
          <div className="mx-auto flex h-[64px] w-full max-w-3xl items-center justify-between px-5">
            <ZaytoonLogo href="/menu?table=5" />
            <Link href="/menu?table=5" className="text-xs font-extrabold text-brand-700 hover:text-brand-800">
              العودة للمنيو
            </Link>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 py-16 text-center">
          <div className="grid h-20 w-20 place-items-center rounded-3xl bg-brand-50 text-4xl" aria-hidden="true">🧾</div>
          <h1 className="mt-5 font-display text-2xl font-black text-ink">لم نعثر على هذا الطلب</h1>
          <p className="mt-2 max-w-sm text-sm leading-7 text-muted">
            كود الطلب <span className="rounded-lg bg-white px-2 py-0.5 font-mono text-xs font-bold text-ink ring-1 ring-line">{code}</span> غير
            موجود أو ربما تم حذفه. راجع الكود المكتوب في الإيصال، أو ابدأ طلبًا جديدًا من المنيو.
          </p>
          <Link
            href="/menu?table=5"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-brand-900/20 transition hover:bg-brand-800"
          >
            <Icon name="utensils" className="h-4.5 w-4.5" />
            افتح المنيو واطلب
          </Link>
        </main>
      </div>
    );
  }

  return <OrderTracker initialOrder={order} />;
}
