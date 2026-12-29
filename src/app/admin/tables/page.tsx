import { headers } from "next/headers";
import QRCode from "qrcode";
import { ar } from "@/lib/format";
import { Icon } from "@/components/icons";

export const dynamic = "force-dynamic";

export const metadata = { title: "أكواد QR للطاولات | مائدة" };

const TABLES = Array.from({ length: 12 }, (_, i) => i + 1);

export default async function AdminTablesPage() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3002";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");

  const cards = await Promise.all(
    TABLES.map(async (n) => {
      const url = `${proto}://${host}/menu?table=${n}`;
      const svg = await QRCode.toString(url, {
        type: "svg",
        margin: 1,
        width: 180,
        errorCorrectionLevel: "M",
        color: { dark: "#652519", light: "#fffaf3" },
      });
      return { n, url, svg };
    })
  );

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11.5px] font-extrabold text-brand-700">أكواد QR للطاولات</p>
          <h1 className="mt-1 font-display text-[1.8rem] font-black leading-tight text-ink sm:text-[2rem]">اطبع كودًا لكل طاولة… وابدأ استقبال الطلبات</h1>
          <p className="mt-1.5 text-[12.5px] font-semibold text-muted">
            كل كود يفتح منيو «زيتون» ويربط الطلب تلقائيًا برقم الطاولة. اطبع الصفحة وثبّت الكود على كل طاولة.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2.5 text-[12px] font-extrabold text-ink ring-1 ring-line">
            <Icon name="qr" className="h-4 w-4 text-brand-600" />
            {ar(TABLES.length)} طاولة جاهزة
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-brand-100 bg-brand-50/70 px-4 py-3 text-[11.5px] font-bold text-brand-900">
        <Icon name="info" className="h-4 w-4 shrink-0 text-brand-700" />
        <span>
          الأكواد دي حقيقية وبتشاور على <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[11px] text-brand-800 ring-1 ring-brand-100">/menu?table=N</span> —
          جرّب امسح أي كود بكاميرا الموبايل وهيظهرلك المنيو مباشرة.
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
        {cards.map(({ n, url, svg }) => (
          <article
            key={n}
            className="relative overflow-hidden rounded-3xl bg-white p-3.5 shadow-[0_14px_40px_-34px_rgba(36,22,17,0.6)] ring-1 ring-line/80 sm:p-4"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-3 py-1.5 font-display text-[12px] font-extrabold text-white shadow-md shadow-brand-900/20">
                <Icon name="table" className="h-3.5 w-3.5" />
                طاولة {ar(n)}
              </span>
              <span className="font-display text-[11px] font-extrabold tracking-[0.18em] text-muted/70">ZAYTOON</span>
            </div>

            <div className="mx-auto mt-3 aspect-square w-full max-w-[138px] rounded-2xl bg-cream p-2 ring-1 ring-line [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />

            <p className="mt-3 text-center text-[11.5px] font-extrabold text-ink">امسح الكود واطلب من موبايلك</p>
            <p className="mt-1 truncate text-center text-[9.5px] font-semibold text-muted" dir="ltr" title={url}>
              {url.replace(/^https?:\/\//, "")}
            </p>
          </article>
        ))}
      </div>

      <p className="mt-5 text-center text-[11px] font-semibold text-muted">
        في النسخة الحقيقية: تقدر تطبع الأكواد بستايل مخصص لكل مطعم (لوجو + ألوان + رقم الطاولة) — دي نسخة تجريبية للعرض.
      </p>
    </div>
  );
}
